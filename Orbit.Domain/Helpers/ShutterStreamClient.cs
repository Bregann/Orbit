using Orbit.Domain.DTOs.Places;
using Orbit.Domain.Interfaces.Helpers;
using Serilog;
using System.Net.Http.Json;

namespace Orbit.Domain.Helpers
{
    /// <summary>
    /// Reads the album list from ShutterStream's public API. It has no login here, so it only ever sees published albums
    /// </summary>
    public class ShutterStreamClient(HttpClient httpClient) : IShutterStreamClient
    {
        private const string BaseUrl = "https://shutterstream.bregan.me";

        // ShutterStream's PhotoSize.Small, the 1024px version
        private const int SmallPhotoSize = 0;

        public static string GetAlbumUrl(int albumId) => $"{BaseUrl}/album/{albumId}";

        public async Task<GetShutterStreamAlbumsDto> GetAlbums()
        {
            try
            {
                var response = await httpClient.GetFromJsonAsync<ShutterStreamAlbumsResponse>($"{BaseUrl}/api/Albums/GetAlbums");

                return new GetShutterStreamAlbumsDto
                {
                    IsAvailable = true,
                    Albums = (response?.Albums ?? []).Select(a => new ShutterStreamAlbumItem
                    {
                        AlbumId = a.AlbumId,
                        Title = a.Title,
                        PhotoCount = a.PhotoCount,
                        AlbumDate = a.AlbumDate,
                        CoverImageUrl = a.CoverPhotoId != null
                            ? $"{BaseUrl}/api/Photos/GetPhotoImage?photoId={a.CoverPhotoId}&size={SmallPhotoSize}&v={a.CoverPhotoVersion}"
                            : null
                    }).ToArray()
                };
            }
            catch (Exception ex)
            {
                Log.Warning("[ShutterStream] Couldn't get the albums: {Message}", ex.Message);

                return new GetShutterStreamAlbumsDto
                {
                    IsAvailable = false,
                    Albums = []
                };
            }
        }
    }
}
