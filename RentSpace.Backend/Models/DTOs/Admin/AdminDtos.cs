using System;

namespace RentalBookingSystem.API.Models.DTOs.Admin
{
    public class UserStatusUpdateDto
    {
        public bool IsActive { get; set; }
    }

    public class UserAdminDto
    {
        public int UserId { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? PhoneNumber { get; set; }
        public string Role { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public bool IsActive { get; set; }
    }

    public class ListingAdminDto
    {
        public int ListingId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string SubCategory { get; set; } = string.Empty;
        public decimal BasePrice { get; set; }
        public string Status { get; set; } = string.Empty;
        public string VendorName { get; set; } = string.Empty;
        public string VendorEmail { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }

    public class BookingAdminDto
    {
        public int BookingId { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public string CustomerEmail { get; set; } = string.Empty;
        public string ListingTitle { get; set; } = string.Empty;
        public DateTime MoveInDate { get; set; }
        public string Status { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }

    public class DashboardStatsDto
    {
        public int TotalUsers { get; set; }
        public int TotalVendors { get; set; }
        public int TotalListings { get; set; }
        public int TotalBookings { get; set; }
        public decimal TotalRevenue { get; set; }
    }

    public class ListingApprovalDto
    {
        public bool Approve { get; set; }
    }

    public class CategoryAdminDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string IconUrl { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public int SubCategoryCount { get; set; }
    }
}
