using Orbit.Domain.Exceptions;
using Orbit.Domain.Helpers;
using Orbit.Tests.Infrastructure;

namespace Orbit.Tests.Helpers
{
    [TestFixture]
    public class PlaceSearchClientTests
    {
        [Test]
        public async Task SearchPlaces_ShouldReturnNamesCountriesAndCoordinates()
        {
            // Arrange
            using var httpClient = MockFactory.CreateMockHttpClient("""
                [
                    {"lat":"54.6013","lon":"-3.1347","name":"Keswick","display_name":"Keswick, Cumberland, England, United Kingdom","address":{"country":"United Kingdom"}},
                    {"lat":"51.5","lon":"-0.12","name":"","display_name":"10, Some Street, London","address":{}}
                ]
                """);

            // Act
            var result = await new PlaceSearchClient(httpClient).SearchPlaces("keswick");

            // Assert
            Assert.That(result.Results, Has.Length.EqualTo(2));
            Assert.That(result.Results[0].Name, Is.EqualTo("Keswick"));
            Assert.That(result.Results[0].Country, Is.EqualTo("United Kingdom"));
            Assert.That(result.Results[0].Latitude, Is.EqualTo(54.6013));
            Assert.That(result.Results[0].Longitude, Is.EqualTo(-3.1347));
            Assert.That(result.Results[1].Name, Is.EqualTo("10"));
        }

        [Test]
        public async Task SearchPlaces_ShouldThrowBadRequestException_WhenQueryIsBlank()
        {
            // Arrange
            using var httpClient = MockFactory.CreateMockHttpClient("[]");

            // Act & Assert
            await Assert.ThrowsAsync<BadRequestException>(async () => await new PlaceSearchClient(httpClient).SearchPlaces(" "));
        }

        [Test]
        public async Task LookUpPlace_ShouldReturnNothing_WhenTheCoordinatesAreAtSea()
        {
            // Arrange
            using var httpClient = MockFactory.CreateMockHttpClient("""{"error":"Unable to geocode"}""");

            // Act
            var result = await new PlaceSearchClient(httpClient).LookUpPlace(0, -30);

            // Assert
            Assert.That(result.Results, Is.Empty);
        }
    }
}
