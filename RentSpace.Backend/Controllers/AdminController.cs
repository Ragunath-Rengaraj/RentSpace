using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RentalBookingSystem.API.Data;
using RentalBookingSystem.API.Models;
using System.Threading.Tasks;
using System.Linq;

namespace RentalBookingSystem.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class AdminController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AdminController(AppDbContext context)
        {
            _context = context;
        }

        // ========================
        // Dto for Status Update
        // ========================
        public class UserStatusUpdateDto
        {
            public bool IsActive { get; set; }
        }

        // ========================
        // User Management
        // ========================

        [HttpGet("users")]
        public async Task<IActionResult> GetAllUsers()
        {
            var users = await _context.Users
                .Select(u => new 
                {
                    u.UserId,
                    u.FullName,
                    u.Email,
                    u.PhoneNumber,
                    u.Role,
                    u.CreatedAt,
                    u.IsActive
                })
                .ToListAsync();

            return Ok(users);
        }

        [HttpDelete("users/{id}")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null) return NotFound(new { message = "User not found." });

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();

            return Ok(new { message = "User deleted successfully." });
        }

        [HttpPut("users/{id}/status")]
        public async Task<IActionResult> UpdateUserStatus(int id, [FromBody] UserStatusUpdateDto request)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null) return NotFound(new { message = "User not found." });

            user.IsActive = request.IsActive;
            await _context.SaveChangesAsync();

            var status = request.IsActive ? "activated" : "deactivated";
            return Ok(new { message = $"User {status} successfully." });
        }

        // ========================
        // Property Management
        // ========================

        [HttpGet("properties")]
        public async Task<IActionResult> GetAllProperties()
        {
            var properties = await _context.RentalSpaces
                .Include(p => p.Vendor)
                .Select(p => new
                {
                    p.SpaceId,
                    p.Title,
                    p.Category,
                    p.RentAmount,
                    p.Status,
                    VendorName = p.Vendor.FullName,
                    VendorEmail = p.Vendor.Email,
                    p.CreatedAt
                })
                .ToListAsync();

            return Ok(properties);
        }

        [HttpDelete("properties/{id}")]
        public async Task<IActionResult> DeleteProperty(int id)
        {
            var property = await _context.RentalSpaces.FindAsync(id);
            if (property == null) return NotFound(new { message = "Property not found." });

            _context.RentalSpaces.Remove(property);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Property deleted successfully." });
        }

        // ========================
        // Booking Management
        // ========================

        [HttpGet("bookings")]
        public async Task<IActionResult> GetAllBookings()
        {
            var bookings = await _context.Bookings
                .Include(b => b.Customer)
                .Include(b => b.Space)
                .Select(b => new
                {
                    b.BookingId,
                    CustomerName = b.Customer.FullName,
                    CustomerEmail = b.Customer.Email,
                    PropertyName = b.Space.Title,
                    b.MoveInDate,
                    b.Status,
                    b.CreatedAt
                })
                .ToListAsync();

            return Ok(bookings);
        }

        [HttpDelete("bookings/{id}")]
        public async Task<IActionResult> CancelBooking(int id)
        {
            var booking = await _context.Bookings.FindAsync(id);
            if (booking == null) return NotFound(new { message = "Booking not found." });

            _context.Bookings.Remove(booking); // Or change status to Cancelled
            await _context.SaveChangesAsync();

            return Ok(new { message = "Booking deleted successfully." });
        }

        // ========================
        // Dashboard Stats
        // ========================

        [HttpGet("dashboard-stats")]
        public async Task<IActionResult> GetDashboardStats()
        {
            var totalUsers = await _context.Users.CountAsync();
            var totalProperties = await _context.RentalSpaces.CountAsync();
            var totalBookings = await _context.Bookings.CountAsync();

            return Ok(new
            {
                TotalUsers = totalUsers,
                TotalProperties = totalProperties,
                TotalBookings = totalBookings
            });
        }
    }
}
