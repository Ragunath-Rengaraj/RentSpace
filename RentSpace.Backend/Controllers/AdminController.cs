using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RentalBookingSystem.API.Models.DTOs.Admin;
using RentalBookingSystem.API.Services.Interfaces;
using System.Threading.Tasks;

namespace RentalBookingSystem.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class AdminController : ControllerBase
    {
        private readonly IAdminService _adminService;

        public AdminController(IAdminService adminService)
        {
            _adminService = adminService;
        }

        [HttpGet("users")]
        public async Task<IActionResult> GetAllUsers()
        {
            var users = await _adminService.GetAllUsersAsync();
            return Ok(users);
        }

        [HttpDelete("users/{id}")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            var success = await _adminService.DeleteUserAsync(id);
            if (!success) 
            {
                return NotFound(new { message = "User not found." });
            }

            return Ok(new { message = "User deleted successfully." });
        }

        [HttpPut("users/{id}/status")]
        public async Task<IActionResult> UpdateUserStatus(int id, [FromBody] UserStatusUpdateDto request)
        {
            var success = await _adminService.UpdateUserStatusAsync(id, request.IsActive);
            if (!success) 
            {
                return NotFound(new { message = "User not found." });
            }

            var status = request.IsActive ? "activated" : "deactivated";
            return Ok(new { message = $"User {status} successfully." });
        }

        [HttpGet("listings")]
        public async Task<IActionResult> GetAllListings()
        {
            var listings = await _adminService.GetAllListingsAsync();
            return Ok(listings);
        }

        [HttpDelete("listings/{id}")]
        public async Task<IActionResult> DeleteListing(int id)
        {
            var success = await _adminService.DeleteListingAsync(id);
            if (!success)
            {
                return NotFound(new { message = "Listing not found." });
            }

            return Ok(new { message = "Listing deleted successfully." });
        }

        [HttpGet("bookings")]
        public async Task<IActionResult> GetAllBookings()
        {
            var bookings = await _adminService.GetAllBookingsAsync();
            return Ok(bookings);
        }

        [HttpDelete("bookings/{id}")]
        public async Task<IActionResult> CancelBooking(int id)
        {
            var success = await _adminService.CancelBookingAsync(id);
            if (!success) 
            {
                return NotFound(new { message = "Booking not found." });
            }

            return Ok(new { message = "Booking deleted successfully." });
        }

        
        // Dashboard Stats
        

        [HttpPut("users/{id}")]
        public async Task<IActionResult> UpdateUser(int id, [FromBody] UserAdminDto request)
        {
            var success = await _adminService.UpdateUserAsync(id, request);
            if (!success) return NotFound(new { message = "User not found." });
            return Ok(new { message = "User updated successfully." });
        }

        [HttpGet("vendors")]
        public async Task<IActionResult> GetAllVendors()
        {
            var vendors = await _adminService.GetAllVendorsAsync();
            return Ok(vendors);
        }

        [HttpPost("listings/{id}/approve")]
        public async Task<IActionResult> ApproveListing(int id, [FromBody] ListingApprovalDto request)
        {
            var success = await _adminService.ApproveListingAsync(id, request.Approve);
            if (!success) return NotFound(new { message = "Listing not found." });
            
            var action = request.Approve ? "approved" : "rejected";
            return Ok(new { message = $"Listing {action} successfully." });
        }

        [HttpGet("dashboard-stats")]
        public async Task<IActionResult> GetDashboardStats()
        {
            var stats = await _adminService.GetDashboardStatsAsync();
            return Ok(stats);
        }
    }
}
