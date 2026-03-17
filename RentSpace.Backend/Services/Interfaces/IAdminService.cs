using System.Collections.Generic;
using System.Threading.Tasks;
using RentalBookingSystem.API.Models.DTOs.Admin;

namespace RentalBookingSystem.API.Services.Interfaces
{
    /// <summary>
    /// Service to handle admin-related operations such as managing users, properties, and bookings.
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
        Task<bool> UpdateUserAsync(int userId, UserAdminDto userDto);
        Task<IEnumerable<UserAdminDto>> GetAllVendorsAsync();
        Task<bool> ApproveListingAsync(int listingId, bool approve);
        Task<DashboardStatsDto> GetDashboardStatsAsync();
    }
}
