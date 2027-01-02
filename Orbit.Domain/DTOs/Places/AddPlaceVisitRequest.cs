namespace Orbit.Domain.DTOs.Places
{
    public class AddPlaceVisitRequest
    {
        public required string PlaceName { get; set; }
        public string? Country { get; set; }
        public required double Latitude { get; set; }
        public required double Longitude { get; set; }

        /// <summary>
        /// Only used when StartDate is null, for visits where just the year is known
        /// </summary>
        public int? VisitYear { get; set; }

        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public string? Notes { get; set; }
        public int? ShutterStreamAlbumId { get; set; }
    }
}
