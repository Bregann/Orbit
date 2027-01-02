using Orbit.Domain.Helpers;
using Orbit.Tests.Infrastructure;

namespace Orbit.Tests.Helpers
{
    [TestFixture]
    public class ShutterStreamClientTests
    {
        [Test]
        public async Task GetAlbums_ShouldReturnAlbumsWithCoverUrls()
        {
            // Arrange
            using var httpClient = MockFactory.CreateMockHttpClient("""
                {"albums":[
                    {"albumId":12,"title":"Lake District","description":"","photoCount":34,"coverPhotoId":501,"coverPhotoVersion":1767312000,"albumDate":"2026-05-03T09:30:00Z"},
                    {"albumId":13,"title":"No cover","description":"","photoCount":1,"coverPhotoId":null,"coverPhotoVersion":null,"albumDate":null}
                ]}
                """);

            // Act
            var result = await new ShutterStreamClient(httpClient).GetAlbums();

            // Assert
            Assert.That(result.IsAvailable, Is.True);
            Assert.That(result.Albums, Has.Length.EqualTo(2));
            Assert.That(result.Albums[0].Title, Is.EqualTo("Lake District"));
            Assert.That(result.Albums[0].PhotoCount, Is.EqualTo(34));
            Assert.That(result.Albums[0].CoverImageUrl, Does.EndWith("/api/Photos/GetPhotoImage?photoId=501&size=0&v=1767312000"));
            Assert.That(result.Albums[1].CoverImageUrl, Is.Null);
        }

        [Test]
        public async Task GetAlbums_ShouldBeUnavailable_WhenTheResponseIsNotAlbums()
        {
            // Arrange
            using var httpClient = MockFactory.CreateMockHttpClient("<html>Bad gateway</html>");

            // Act
            var result = await new ShutterStreamClient(httpClient).GetAlbums();

            // Assert
            Assert.That(result.IsAvailable, Is.False);
            Assert.That(result.Albums, Is.Empty);
        }
    }
}
