namespace Orbit.Domain.DTOs.Places
{
    /// <summary>
    /// What ShutterStream's own GET /api/Albums/GetAlbums sends back
    /// </summary>
    public class ShutterStreamAlbumsResponse
    {
        public ShutterStreamAlbumSummary[] Albums { get; set; } = [];
    }

    public class ShutterStreamAlbumSummary
    {
        public int AlbumId { get; set; }
        public string Title { get; set; } = string.Empty;
        public int PhotoCount { get; set; }
        public int? CoverPhotoId { get; set; }
        public long? CoverPhotoVersion { get; set; }
        public DateTime? AlbumDate { get; set; }
    }
}
