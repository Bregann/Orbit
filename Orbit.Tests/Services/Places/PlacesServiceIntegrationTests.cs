using Microsoft.EntityFrameworkCore;
using Orbit.Domain.DTOs.Places;
using Orbit.Domain.Exceptions;
using Orbit.Domain.Services.Places;
using Orbit.Tests.Infrastructure;

namespace Orbit.Tests.Services.Places
{
    [TestFixture]
    public class PlacesServiceIntegrationTests : DatabaseIntegrationTestBase
    {
        private PlacesService _placesService = null!;

        protected override async Task CustomSetUp()
        {
            await TestDatabaseSeedHelper.SeedTestUser(DbContext);
            await TestDatabaseSeedHelper.SeedTestPlaceVisits(DbContext);

            _placesService = new PlacesService(DbContext);
        }

        private static AddPlaceVisitRequest CreateRequest() => new()
        {
            PlaceName = " Reykjavík ",
            Country = "Iceland",
            Latitude = 64.146,
            Longitude = -21.9422,
            StartDate = new DateTime(2025, 2, 10),
            EndDate = new DateTime(2025, 2, 14),
            Notes = "Northern lights",
            ShutterStreamAlbumId = 7
        };

        [Test]
        public async Task GetPlaceVisits_ShouldReturnNewestFirst()
        {
            // Act
            var result = await _placesService.GetPlaceVisits();

            // Assert
            Assert.That(result.Visits.Select(v => v.PlaceName), Is.EqualTo(new[] { "Whitby", "Keswick", "Barcelona" }));
        }

        [Test]
        public async Task GetPlaceVisits_ShouldOnlyLinkVisitsWithAnAlbum()
        {
            // Act
            var result = await _placesService.GetPlaceVisits();

            // Assert
            Assert.That(result.Visits.Single(v => v.PlaceName == "Keswick").ShutterStreamAlbumUrl, Does.EndWith("/album/12"));
            Assert.That(result.Visits.Single(v => v.PlaceName == "Whitby").ShutterStreamAlbumUrl, Is.Null);
        }

        [Test]
        public async Task AddPlaceVisit_ShouldCreateVisitFiledUnderItsStartYear()
        {
            // Act
            var visitId = await _placesService.AddPlaceVisit(CreateRequest());

            // Assert
            DbContext.ChangeTracker.Clear();
            var visit = await DbContext.PlaceVisits.FindAsync(visitId);
            Assert.That(visit, Is.Not.Null);
            Assert.That(visit.PlaceName, Is.EqualTo("Reykjavík"));
            Assert.That(visit.VisitYear, Is.EqualTo(2025));
            Assert.That(visit.StartDate, Is.EqualTo(new DateTime(2025, 2, 10, 0, 0, 0, DateTimeKind.Utc)));
            Assert.That(visit.EndDate, Is.EqualTo(new DateTime(2025, 2, 14, 0, 0, 0, DateTimeKind.Utc)));
            Assert.That(visit.ShutterStreamAlbumId, Is.EqualTo(7));
        }

        [Test]
        public async Task AddPlaceVisit_ShouldEndOnTheStartDate_WhenThereIsNoEndDate()
        {
            // Arrange
            var request = CreateRequest();
            request.EndDate = null;

            // Act
            var visitId = await _placesService.AddPlaceVisit(request);

            // Assert
            var visit = await DbContext.PlaceVisits.FindAsync(visitId);
            Assert.That(visit!.EndDate, Is.EqualTo(visit.StartDate));
        }

        [Test]
        public async Task AddPlaceVisit_ShouldAllowJustAYear()
        {
            // Arrange
            var request = CreateRequest();
            request.StartDate = null;
            request.EndDate = null;
            request.VisitYear = 2009;

            // Act
            var visitId = await _placesService.AddPlaceVisit(request);

            // Assert
            var visit = await DbContext.PlaceVisits.FindAsync(visitId);
            Assert.That(visit!.VisitYear, Is.EqualTo(2009));
            Assert.That(visit.StartDate, Is.Null);
            Assert.That(visit.EndDate, Is.Null);
        }

        private static TestCaseData Invalid(string name, Action<AddPlaceVisitRequest> makeInvalid) =>
            new TestCaseData(makeInvalid).SetArgDisplayNames(name);

        private static IEnumerable<TestCaseData> InvalidRequests()
        {
            yield return Invalid("no name", r => r.PlaceName = " ");
            yield return Invalid("latitude off the map", r => r.Latitude = 91);
            yield return Invalid("longitude not a number", r => r.Longitude = double.NaN);
            yield return Invalid("ends before it starts", r => r.EndDate = new DateTime(2025, 2, 9));
            yield return Invalid("end date only", r => r.StartDate = null);
            yield return Invalid("no date or year", r => { r.StartDate = null; r.EndDate = null; });
            yield return Invalid("year too early", r => { r.StartDate = null; r.EndDate = null; r.VisitYear = 1066; });
        }

        [TestCaseSource(nameof(InvalidRequests))]
        public async Task AddPlaceVisit_ShouldThrowBadRequestException_WhenInvalid(Action<AddPlaceVisitRequest> makeInvalid)
        {
            // Arrange
            var request = CreateRequest();
            makeInvalid(request);

            // Act & Assert
            await Assert.ThrowsAsync<BadRequestException>(async () => await _placesService.AddPlaceVisit(request));
        }

        [Test]
        public async Task UpdatePlaceVisit_ShouldUpdateExistingVisit()
        {
            // Arrange
            var existing = DbContext.PlaceVisits.First(v => v.PlaceName == "Keswick");
            var request = new UpdatePlaceVisitRequest
            {
                Id = existing.Id,
                PlaceName = "Derwentwater",
                Latitude = 54.58,
                Longitude = -3.14,
                VisitYear = 2024,
                Notes = " "
            };

            // Act
            await _placesService.UpdatePlaceVisit(request);

            // Assert
            DbContext.ChangeTracker.Clear();
            var updated = await DbContext.PlaceVisits.FindAsync(existing.Id);
            Assert.That(updated, Is.Not.Null);
            Assert.That(updated.PlaceName, Is.EqualTo("Derwentwater"));
            Assert.That(updated.Country, Is.Null);
            Assert.That(updated.VisitYear, Is.EqualTo(2024));
            Assert.That(updated.StartDate, Is.Null);
            Assert.That(updated.Notes, Is.Null);
            Assert.That(updated.ShutterStreamAlbumId, Is.Null);
        }

        [Test]
        public async Task UpdatePlaceVisit_ShouldThrowNotFoundException_WhenVisitNotFound()
        {
            // Arrange
            var request = new UpdatePlaceVisitRequest { Id = 99999, PlaceName = "Nowhere", Latitude = 0, Longitude = 0, VisitYear = 2024 };

            // Act & Assert
            var exception = await Assert.ThrowsAsync<NotFoundException>(async () => await _placesService.UpdatePlaceVisit(request));

            Assert.That(exception.Message, Does.Contain("Place visit with ID 99999 not found"));
        }

        [Test]
        public async Task DeletePlaceVisit_ShouldRemoveVisit()
        {
            // Arrange
            var visitId = DbContext.PlaceVisits.First().Id;
            var initialCount = await DbContext.PlaceVisits.CountAsync();

            // Act
            await _placesService.DeletePlaceVisit(visitId);

            // Assert
            DbContext.ChangeTracker.Clear();
            Assert.That(await DbContext.PlaceVisits.FindAsync(visitId), Is.Null);
            Assert.That(await DbContext.PlaceVisits.CountAsync(), Is.EqualTo(initialCount - 1));
        }

        [Test]
        public async Task DeletePlaceVisit_ShouldThrowNotFoundException_WhenVisitNotFound()
        {
            // Act & Assert
            await Assert.ThrowsAsync<NotFoundException>(async () => await _placesService.DeletePlaceVisit(99999));
        }
    }
}
