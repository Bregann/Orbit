using Orbit.Domain.DTOs.Places;
using Orbit.Domain.Exceptions;
using Orbit.Domain.Interfaces.Helpers;
using Serilog;
using System.Globalization;
using System.Net.Http.Json;
using System.Text.Json;

namespace Orbit.Domain.Helpers
{
    /// <summary>
    /// Finds places with OpenStreetMap's free Nominatim service. Its usage policy allows one request a second from an
    /// app that names itself, and no searching while typing, so the site only searches when asked to
    /// </summary>
    public class PlaceSearchClient(HttpClient httpClient) : IPlaceSearchClient
    {
        private const string BaseUrl = "https://nominatim.openstreetmap.org";
        private const string UserAgent = "Orbit/1.0 (+https://orbit.bregan.me)";
        private const int MaxResults = 6;

        // Nominatim's zoom for a town or city, rather than the nearest house
        private const int TownZoom = 10;

        public async Task<SearchPlacesDto> SearchPlaces(string query)
        {
            if (string.IsNullOrWhiteSpace(query))
            {
                throw new BadRequestException("Enter a place to search for.");
            }

            var places = await Get<NominatimPlace[]>($"search?format=jsonv2&addressdetails=1&accept-language=en&limit={MaxResults}&q={Uri.EscapeDataString(query.Trim())}");

            return ToDto(places ?? []);
        }

        public async Task<SearchPlacesDto> LookUpPlace(double latitude, double longitude)
        {
            var coordinates = string.Create(CultureInfo.InvariantCulture, $"lat={latitude}&lon={longitude}");
            var place = await Get<NominatimPlace>($"reverse?format=jsonv2&accept-language=en&zoom={TownZoom}&{coordinates}");

            return ToDto(place != null ? [place] : []);
        }

        private async Task<T?> Get<T>(string path)
        {
            try
            {
                using HttpRequestMessage request = new(HttpMethod.Get, $"{BaseUrl}/{path}");
                request.Headers.UserAgent.ParseAdd(UserAgent);

                using var response = await httpClient.SendAsync(request);
                response.EnsureSuccessStatusCode();

                return await response.Content.ReadFromJsonAsync<T>();
            }
            catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or JsonException)
            {
                Log.Warning("[PlaceSearch] Couldn't look up a place: {Message}", ex.Message);
                throw new BadRequestException("The place search isn't responding. You can still click the map and type the name in.");
            }
        }

        private static SearchPlacesDto ToDto(NominatimPlace[] places)
        {
            List<PlaceSearchResult> results = [];

            foreach (var place in places)
            {
                if (string.IsNullOrEmpty(place.DisplayName) ||
                    !double.TryParse(place.Latitude, NumberStyles.Float, CultureInfo.InvariantCulture, out var latitude) ||
                    !double.TryParse(place.Longitude, NumberStyles.Float, CultureInfo.InvariantCulture, out var longitude))
                {
                    continue;
                }

                results.Add(new PlaceSearchResult
                {
                    // Some results, such as a bare address, have no name of their own
                    Name = !string.IsNullOrEmpty(place.Name) ? place.Name : place.DisplayName.Split(',')[0],
                    Country = place.Address?.Country,
                    FullName = place.DisplayName,
                    Latitude = latitude,
                    Longitude = longitude
                });
            }

            return new SearchPlacesDto { Results = [.. results] };
        }
    }
}
