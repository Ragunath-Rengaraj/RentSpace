using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RentalBookingSystem.API.Models
{
    public class SpaceImage
    {
        [Key]
        public int ImageId { get; set; }

        [Required]
        public int SpaceId { get; set; }

        [ForeignKey("SpaceId")]
        public RentalSpace Space { get; set; } = null!;

        [Required]
        [StringLength(500)]
        public string ImageUrl { get; set; } = string.Empty;

        public bool IsPrimary { get; set; }
    }
}
