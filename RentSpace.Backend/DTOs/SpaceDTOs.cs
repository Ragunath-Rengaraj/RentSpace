using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using RentalBookingSystem.API.Models;

namespace RentalBookingSystem.API.DTOs
{
    public class SpaceDto
    {
        public int SpaceId { get; set; }
        public int VendorId { get; set; }
        public string VendorName { get; set; } = string.Empty;
        public string VendorPhone { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public SpaceCategory Category { get; set; }
        public decimal RentAmount { get; set; }
        public decimal DepositAmount { get; set; }
        public string Address { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public string State { get; set; } = string.Empty;
        public string Pincode { get; set; } = string.Empty;
        public double? Latitude { get; set; }
        public double? Longitude { get; set; }
        public DateTime AvailableFrom { get; set; }
        public DateTime? AvailableUntil { get; set; }
        public int MaxOccupants { get; set; }
        public decimal AreaSqFt { get; set; }
        public FurnishingStatus Furnishing { get; set; }
        public bool ParkingAvailable { get; set; }
        public bool PetFriendly { get; set; }
        public SpaceStatus Status { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }

        public List<SpaceImageDto> Images { get; set; } = new List<SpaceImageDto>();
        public List<string> Amenities { get; set; } = new List<string>();
        public double AverageRating { get; set; }
        public int ReviewCount { get; set; }
    }

    public class SpaceImageDto
    {
        public int ImageId { get; set; }
        public string ImageUrl { get; set; } = string.Empty;
        public bool IsPrimary { get; set; }
    }

    public class CreateSpaceDto
    {
        [Required]
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        [Required]
        public SpaceCategory Category { get; set; }
        [Required]
        public decimal RentAmount { get; set; }
        public decimal DepositAmount { get; set; }
        [Required]
        public string Address { get; set; } = string.Empty;
        [Required]
        public string City { get; set; } = string.Empty;
        public string State { get; set; } = string.Empty;
        public string Pincode { get; set; } = string.Empty;
        public double? Latitude { get; set; }
        public double? Longitude { get; set; }
        [Required]
        public DateTime AvailableFrom { get; set; }
        public DateTime? AvailableUntil { get; set; }
        [Required]
        public int MaxOccupants { get; set; }
        [Required]
        public decimal AreaSqFt { get; set; }
        [Required]
        public FurnishingStatus Furnishing { get; set; }
        public bool ParkingAvailable { get; set; }
        public bool PetFriendly { get; set; }
        public List<string> Amenities { get; set; } = new List<string>();
    }

    public class UpdateSpaceDto : CreateSpaceDto
    {
        public SpaceStatus Status { get; set; }
    }

    public class SpaceListDto
    {
        public int SpaceId { get; set; }
        public string Title { get; set; } = string.Empty;
        public SpaceCategory Category { get; set; }
        public decimal RentAmount { get; set; }
        public string City { get; set; } = string.Empty;
        public string State { get; set; } = string.Empty;
        public FurnishingStatus Furnishing { get; set; }
        public decimal AreaSqFt { get; set; }
        public bool ParkingAvailable { get; set; }
        public bool PetFriendly { get; set; }
        public DateTime AvailableFrom { get; set; }
        public string? PrimaryImageUrl { get; set; }
        public int MaxOccupants { get; set; }
        public double AverageRating { get; set; }
        public int ReviewCount { get; set; }
    }
}
