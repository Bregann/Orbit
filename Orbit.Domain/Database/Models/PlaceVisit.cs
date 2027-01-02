using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Orbit.Domain.Database.Models
{
    /// <summary>
    /// One trip to somewhere on the places map. Going back to the same place adds another row with the same coordinates
    /// </summary>
    public class PlaceVisit
    {
        [Key, DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        public required string PlaceName { get; set; }

        public string? Country { get; set; }

        [Required]
        public required double Latitude { get; set; }

        [Required]
        public required double Longitude { get; set; }

        /// <summary>
        /// The year the visit is filed under. Always the year of StartDate when there is one
        /// </summary>
        [Required]
        public required int VisitYear { get; set; }

        /// <summary>
        /// Null when only the year is known, which also keeps the visit off the calendar
        /// </summary>
        public DateTime? StartDate { get; set; }

        /// <summary>
        /// The last day of the visit, the same as StartDate for a day trip. Null when StartDate is
        /// </summary>
        public DateTime? EndDate { get; set; }

        public string? Notes { get; set; }

        /// <summary>
        /// The album in ShutterStream, which has its own database so this isn't a foreign key
        /// </summary>
        public int? ShutterStreamAlbumId { get; set; }

        [Required]
        public required DateTime CreatedAt { get; set; }
    }
}
