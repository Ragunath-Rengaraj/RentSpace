using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using RentalBookingSystem.API.Models;

namespace RentalBookingSystem.API.DTOs
{
    public class CategoryDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string IconUrl { get; set; } = string.Empty;
    }

    public class SubCategoryDto
    {
        public int Id { get; set; }
        public int CategoryId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string PricingUnit { get; set; } = string.Empty;
    }

    public class ListingDto
    {
        public int Id { get; set; }
        public int VendorId { get; set; }
        public string VendorName { get; set; } = string.Empty;
        public string VendorPhone { get; set; } = string.Empty;
        
        public int SubCategoryId { get; set; }
        public string SubCategoryName { get; set; } = string.Empty;
        public string PricingUnit { get; set; } = string.Empty;

        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal BasePrice { get; set; }
        public decimal DepositAmount { get; set; }
        
        public string Address { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public string State { get; set; } = string.Empty;
        public string Pincode { get; set; } = string.Empty;
        public double? Latitude { get; set; }
        public double? Longitude { get; set; }
        
        public DateTime AvailableFrom { get; set; }
        public DateTime? AvailableUntil { get; set; }
        
        public SpaceStatus Status { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }

        public object DynamicAttributes { get; set; } = new { };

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

    public class CreateListingDto
    {
        [Required]
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        
        [Required]
        public int SubCategoryId { get; set; }
        
        [Required]
        public decimal BasePrice { get; set; }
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
        
        public List<string> Amenities { get; set; } = new List<string>();

        // Catch-all for dynamic properties from frontend stepper
        public Dictionary<string, object> DynamicAttributes { get; set; } = new Dictionary<string, object>();
    }

    public class UpdateListingDto : CreateListingDto
    {
        public SpaceStatus Status { get; set; }
    }

    public class ListingSummaryDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public int SubCategoryId { get; set; }
        public string SubCategoryName { get; set; } = string.Empty;
        public string PricingUnit { get; set; } = string.Empty;
        public decimal BasePrice { get; set; }
        public string City { get; set; } = string.Empty;
        public string State { get; set; } = string.Empty;
        public DateTime AvailableFrom { get; set; }
        public string? PrimaryImageUrl { get; set; }
        public double AverageRating { get; set; }
        public int ReviewCount { get; set; }
    }
}
