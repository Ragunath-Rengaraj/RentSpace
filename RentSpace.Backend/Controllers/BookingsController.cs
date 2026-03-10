using AutoMapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RentalBookingSystem.API.Data;
using RentalBookingSystem.API.DTOs;
using RentalBookingSystem.API.Models;
using System.Security.Claims;
using System.Threading.Tasks;

namespace RentalBookingSystem.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class BookingsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public BookingsController(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        [HttpGet("my-bookings")]
        [Authorize(Roles = "Customer")]
        public async Task<ActionResult<IEnumerable<BookingDto>>> GetMyBookings()
        {
            var customerId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            var bookings = await _context.Bookings
                .Include(b => b.Space)
                .Include(b => b.Customer)
                .Where(b => b.CustomerId == customerId)
                .OrderByDescending(b => b.BookingDate)
                .ToListAsync();

            return Ok(_mapper.Map<List<BookingDto>>(bookings));
        }

        [HttpGet("vendor-bookings")]
        [Authorize(Roles = "Vendor")]
        public async Task<ActionResult<IEnumerable<BookingDto>>> GetVendorBookings()
        {
            var vendorId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            var bookings = await _context.Bookings
                .Include(b => b.Space)
                .Include(b => b.Customer)
                .Where(b => b.Space.VendorId == vendorId)
                .OrderByDescending(b => b.BookingDate)
                .ToListAsync();

            return Ok(_mapper.Map<List<BookingDto>>(bookings));
        }

        [HttpPost]
        [Authorize(Roles = "Customer")]
        public async Task<ActionResult<BookingDto>> CreateBooking(CreateBookingDto createDto)
        {
            var customerId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            var space = await _context.RentalSpaces.FindAsync(createDto.SpaceId);
            if (space == null || space.Status != SpaceStatus.Active)
            {
                return BadRequest(new { message = "Space is not available for booking." });
            }

            // Simple total amount calculation based on rent + deposit
            var totalAmount = space.RentAmount + space.DepositAmount; 

            var booking = new Booking
            {
                SpaceId = createDto.SpaceId,
                CustomerId = customerId,
                MoveInDate = createDto.MoveInDate,
                MoveOutDate = createDto.MoveOutDate,
                SpecialRequests = createDto.SpecialRequests,
                TotalAmount = totalAmount,
                Status = BookingStatus.Pending
            };

            space.Status = SpaceStatus.Booked; // Mark space as booked
            
            _context.Bookings.Add(booking);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetMyBookings), new { id = booking.BookingId }, _mapper.Map<BookingDto>(booking));
        }

        [HttpPut("{id}/status")]
        [Authorize(Roles = "Vendor,Customer")]
        public async Task<IActionResult> UpdateBookingStatus(int id, [FromBody] UpdateBookingStatusDto dto)
        {
            var booking = await _context.Bookings
                .Include(b => b.Space)
                .FirstOrDefaultAsync(b => b.BookingId == id);
                
            if (booking == null) return NotFound();

            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var userRole = User.FindFirstValue(ClaimTypes.Role);

            // Customer can only cancel
            if (userRole == "Customer" && dto.Status == BookingStatus.Cancelled)
            {
                if (booking.CustomerId != userId) return Forbid();
            }
            // Vendor can confirm, cancel, complete
            else if (userRole == "Vendor")
            {
                if (booking.Space.VendorId != userId) return Forbid();
            }
            else
            {
                return Forbid();
            }

            booking.Status = dto.Status;
            
            // If cancelled, free up the space
            if (dto.Status == BookingStatus.Cancelled || dto.Status == BookingStatus.Completed)
            {
                booking.Space.Status = SpaceStatus.Active;
            }

            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
