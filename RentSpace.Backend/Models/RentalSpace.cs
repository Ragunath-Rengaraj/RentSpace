using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RentalBookingSystem.API.Models
{
    public enum SpaceCategory
    {
        House,
        Apartment,
        Office,
        Warehouse,
        Shop
    }

    public enum FurnishingStatus
    {
        Unfurnished,
        SemiFurnished,
        FullyFurnished
    }

    public enum SpaceStatus
    {
        Active,
        Booked,
        Inactive,
        Expired
    }

    public class RentalSpace
    {
        [Key]
        public int SpaceId { get; set; }

        [Required]
        public int VendorId { get; set; }

        [ForeignKey("VendorId")]
        public User Vendor { get; set; } = null!;

        [Required]
        [StringLength(200)]
        public string Title { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        [Required]
        [Column(TypeName = "varchar(50)")]
        public SpaceCategory Category { get; set; }

        [Column(TypeName = "decimal(10,2)")]
        public decimal RentAmount { get; set; }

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

        public int MaxOccupants { get; set; }

        [Column(TypeName = "decimal(10,2)")]
        public decimal AreaSqFt { get; set; }

        [Column(TypeName = "varchar(50)")]
        public FurnishingStatus Furnishing { get; set; }

        public bool ParkingAvailable { get; set; }
        public bool PetFriendly { get; set; }

        [Column(TypeName = "varchar(20)")]
        public SpaceStatus Status { get; set; } = SpaceStatus.Active;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        public ICollection<SpaceImage> Images { get; set; } = new List<SpaceImage>();
        public ICollection<SpaceAmenity> Amenities { get; set; } = new List<SpaceAmenity>();
        public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
        public ICollection<Review> Reviews { get; set; } = new List<Review>();
    }
}
