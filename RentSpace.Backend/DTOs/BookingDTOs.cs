using System;
using System.ComponentModel.DataAnnotations;
using RentalBookingSystem.API.Models;

namespace RentalBookingSystem.API.DTOs
{
    public class BookingDto
    {
        public int BookingId { get; set; }
        public int ListingId { get; set; }
        public string ListingTitle { get; set; } = string.Empty;
        public string ListingCity { get; set; } = string.Empty;
        public int CustomerId { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public string CustomerPhone { get; set; } = string.Empty;
        public int VendorId { get; set; }
        public string VendorName { get; set; } = string.Empty;
        public DateTime BookingDate { get; set; }
        public DateTime MoveInDate { get; set; }
        public DateTime? MoveOutDate { get; set; }
        public decimal TotalAmount { get; set; }
        public BookingStatus Status { get; set; }
        public string? SpecialRequests { get; set; }
        public string PricingUnit { get; set; } = string.Empty;
        public string SubCategoryName { get; set; } = string.Empty;
    }

    public class CreateBookingDto
    {
        [Required]
        public int ListingId { get; set; }
        [Required]
        public DateTime MoveInDate { get; set; }
        public DateTime? MoveOutDate { get; set; }
        public string? SpecialRequests { get; set; }
    }

    public class UpdateBookingStatusDto
    {
        [Required]
        public BookingStatus Status { get; set; }
    }

    public class BookedSlotDto
    {
        public DateTime MoveInDate { get; set; }
        public DateTime? MoveOutDate { get; set; }
    }
}
