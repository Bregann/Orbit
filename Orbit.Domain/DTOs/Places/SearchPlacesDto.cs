namespace Orbit.Domain.DTOs.Places
{
    public class SearchPlacesDto
    {
        public required PlaceSearchResult[] Results { get; set; }
    }

    public class PlaceSearchResult
    {
        public required string Name { get; set; }
        public string? Country { get; set; }

        /// <summary>
        /// The full address, to tell apart places with the same name
        /// </summary>
        public required string FullName { get; set; }

        public required double Latitude { get; set; }
        public required double Longitude { get; set; }
    }
}
