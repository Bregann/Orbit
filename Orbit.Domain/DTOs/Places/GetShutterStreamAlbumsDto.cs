namespace Orbit.Domain.DTOs.Places
{
    public class GetShutterStreamAlbumsDto
    {
        /// <summary>
        /// False when ShutterStream couldn't be reached, so an empty list isn't mistaken for having no albums
        /// </summary>
        public required bool IsAvailable { get; set; }

        public required ShutterStreamAlbumItem[] Albums { get; set; }
    }

    public class ShutterStreamAlbumItem
    {
        public required int AlbumId { get; set; }
        public required string Title { get; set; }
        public required int PhotoCount { get; set; }
        public DateTime? AlbumDate { get; set; }
        public string? CoverImageUrl { get; set; }
    }
}
