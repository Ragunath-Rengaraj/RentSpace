using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RentalBookingSystem.API.Models
{
    public enum SpaceStatus
    {
        Active,
        Booked,
        Inactive,
        Expired,
        PendingApproval,
        Rejected
    }

    public class Listing
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int VendorId { get; set; }

        [ForeignKey("VendorId")]
        public User Vendor { get; set; } = null!;

        [Required]
        public int SubCategoryId { get; set; }

        [ForeignKey("SubCategoryId")]
        public SubCategory SubCategory { get; set; } = null!;

        [Required]
        [StringLength(200)]
        public string Title { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        [Column(TypeName = "decimal(10,2)")]
        public decimal BasePrice { get; set; } // RentAmount / Price per PricingUnit

        [Column(TypeName = "decimal(10,2)")]
        public decimal DepositAmount { get; set; }

        [StringLength(300)]
        public string Address { get; set; } = string.Empty;

        [StringLength(100)]
        public string City { get; set; } = string.Empty;

        [StringLength(100)]
        public string State { get; set; } = string.Empty;

        [StringLength(10)]
        public string Pincode { get; set; } = string.Empty;

        public double? Latitude { get; set; }
        public double? Longitude { get; set; }

        public DateTime AvailableFrom { get; set; }
        public DateTime? AvailableUntil { get; set; }

        [Column(TypeName = "varchar(20)")]
        public SpaceStatus Status { get; set; } = SpaceStatus.Active;

        [Column(TypeName = "json")]
        public string DynamicAttributes { get; set; } = "{}";

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        // Assuming you'll rename SpaceImage -> ListingImage etc. later, 
        // For now, let's just keep the old collections but map them to Listing.
        public ICollection<SpaceImage> Images { get; set; } = new List<SpaceImage>();
        public ICollection<SpaceAmenity> Amenities { get; set; } = new List<SpaceAmenity>();
        public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
        public ICollection<Review> Reviews { get; set; } = new List<Review>();
    }
}
