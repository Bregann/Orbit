namespace Orbit.Domain.DTOs.Places
{
    public class GetPlaceVisitsDto
    {
        public required PlaceVisitItem[] Visits { get; set; }
    }

    public class PlaceVisitItem
    {
        public required int Id { get; set; }
        public required string PlaceName { get; set; }
        public string? Country { get; set; }
        public required double Latitude { get; set; }
        public required double Longitude { get; set; }
        public required int VisitYear { get; set; }
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public string? Notes { get; set; }
        public int? ShutterStreamAlbumId { get; set; }

        /// <summary>
        /// Where the album opens, filled in even when the album is private and so isn't in the album list
        /// </summary>
        public string? ShutterStreamAlbumUrl { get; set; }
    }
}
