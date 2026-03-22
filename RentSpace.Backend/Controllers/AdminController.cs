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
            var userList = await _adminService.GetAllUsersAsync();
            return Ok(userList);
        }

        [HttpDelete("users/{id}")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            var userWasDeleted = await _adminService.DeleteUserAsync(id);
            if (!userWasDeleted) 
            {
                return NotFound(new { message = $"User with ID {id} not found." });
            }

            return Ok(new { message = "User account has been successfully removed." });
        }

        [HttpPut("users/{id}/status")]
        public async Task<IActionResult> UpdateUserStatus(int id, [FromBody] UserStatusUpdateDto statusRequest)
        {
            var statusUpdateSuccessful = await _adminService.UpdateUserStatusAsync(id, statusRequest.IsActive);
            if (!statusUpdateSuccessful) 
            {
                return NotFound(new { message = "User not found." });
            }

            var statusLabel = statusRequest.IsActive ? "activated" : "deactivated";
            return Ok(new { message = $"User has been {statusLabel}." });
        }

        [HttpGet("listings")]
        public async Task<IActionResult> GetAllListings()
        {
            var allListings = await _adminService.GetAllListingsAsync();
            return Ok(allListings);
        }

        [HttpDelete("listings/{id}")]
        public async Task<IActionResult> DeleteListing(int id)
        {
            var listingWasRemoved = await _adminService.DeleteListingAsync(id);
            if (!listingWasRemoved)
            {
                return NotFound(new { message = "The specified listing could not be found." });
            }

            return Ok(new { message = "Listing has been successfully deleted." });
        }

        [HttpGet("bookings")]
        public async Task<IActionResult> GetAllBookings()
        {
            var bookingHistory = await _adminService.GetAllBookingsAsync();
            return Ok(bookingHistory);
        }

        [HttpDelete("bookings/{id}")]
        public async Task<IActionResult> CancelBooking(int id)
        {
            var bookingCancelled = await _adminService.CancelBookingAsync(id) ;
            if (!bookingCancelled) 
            {
                return NotFound(new { message = "Booking not found." });
            }

            return Ok(new { message = "Booking has been cancelled and removed." });
        }

        [HttpPut("users/{id}")]
        public async Task<IActionResult> UpdateUser(int id, [FromBody] UserAdminDto userDetails)
        {
            var updateResult = await _adminService.UpdateUserAsync(id, userDetails);
            if (!updateResult) return NotFound(new { message = "User record not found." });
            
            return Ok(new { message = "User profile updated successfully." });
        }

        [HttpGet("vendors")]
        public async Task<IActionResult> GetAllVendors()
        {
            var vendorList = await _adminService.GetAllVendorsAsync();
            return Ok(vendorList);
        }

        [HttpPost("listings/{id}/approve")]
        public async Task<IActionResult> ApproveListing(int id, [FromBody] ListingApprovalDto approvalDetails)
        {
            var approvalProcessed = await _adminService.ApproveListingAsync(id, approvalDetails.Approve);
            if (!approvalProcessed) return NotFound(new { message = "Listing not found." });
            
            var actionTaken = approvalDetails.Approve ? "approved" : "rejected";
            return Ok(new { message = $"The listing has been {actionTaken}." });
        }

        [HttpGet("dashboard-stats")]
        public async Task<IActionResult> GetDashboardStats()
        {
            // TODO: Cache these stats for better performance during peak times
            var platformStats = await _adminService.GetDashboardStatsAsync();
            return Ok(platformStats);
        }
    }
}
