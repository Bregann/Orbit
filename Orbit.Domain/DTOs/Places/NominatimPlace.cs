using System.Text.Json.Serialization;

namespace Orbit.Domain.DTOs.Places
{
    /// <summary>
    /// A place from OpenStreetMap's Nominatim. A reverse lookup in the middle of the sea sends back only an error
    /// </summary>
    public class NominatimPlace
    {
        [JsonPropertyName("name")]
        public string? Name { get; set; }

        [JsonPropertyName("display_name")]
        public string? DisplayName { get; set; }

        // Nominatim sends these as strings
        [JsonPropertyName("lat")]
        public string? Latitude { get; set; }

        [JsonPropertyName("lon")]
        public string? Longitude { get; set; }

        [JsonPropertyName("address")]
        public NominatimAddress? Address { get; set; }
    }

    public class NominatimAddress
    {
        [JsonPropertyName("country")]
        public string? Country { get; set; }
    }
}
