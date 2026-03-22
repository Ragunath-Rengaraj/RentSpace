using System.Collections.Generic;
using System.Threading.Tasks;
using RentalBookingSystem.API.Models.DTOs.Admin;

namespace RentalBookingSystem.API.Services.Interfaces
{
    /// <summary>
    /// Defines administrative operations for managing users, listings, and platform-wide bookings.
    /// </summary>
    public interface IAdminService
    {
        Task<IEnumerable<UserAdminDto>> GetAllUsersAsync();
        
        Task<bool> DeleteUserAsync(int userId);
        
        Task<bool> UpdateUserStatusAsync(int userId, bool isActive);
        
        Task<IEnumerable<ListingAdminDto>> GetAllListingsAsync();
        
        Task<bool> DeleteListingAsync(int listingId);
        
        Task<IEnumerable<BookingAdminDto>> GetAllBookingsAsync();
        
        Task<bool> CancelBookingAsync(int bookingId);
        
        Task<bool> UpdateUserAsync(int userId, UserAdminDto updatedUser);
        
        Task<IEnumerable<UserAdminDto>> GetAllVendorsAsync();
        
        Task<bool> ApproveListingAsync(int listingId, bool shouldApprove);
        
        Task<DashboardStatsDto> GetDashboardStatsAsync();
    }
}
