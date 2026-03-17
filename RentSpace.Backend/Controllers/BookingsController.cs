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
                    .ThenInclude(s => s.SubCategory)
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
                    .ThenInclude(s => s.SubCategory)
                .Include(b => b.Customer)
                .Where(b => b.Space.VendorId == vendorId)
                .OrderByDescending(b => b.BookingDate)
                .ToListAsync();

            return Ok(_mapper.Map<List<BookingDto>>(bookings));
        }

        [HttpGet("listing/{listingId}/booked-slots")]
        public async Task<ActionResult<IEnumerable<BookedSlotDto>>> GetBookedSlots(int listingId, [FromQuery] DateTime date)
        {
            // Broaden window to +/- 1 day to account for potential timezone overlaps 
            // the frontend will do the final precise filtering.
            var targetDateStart = date.Date.AddDays(-1);
            var targetDateEnd = date.Date.AddDays(2);

            var bookedSlots = await _context.Bookings
                .Where(b => b.SpaceId == listingId && 
                            b.Status != BookingStatus.Cancelled &&
                            b.MoveInDate < targetDateEnd && 
                            (b.MoveOutDate == null || b.MoveOutDate > targetDateStart))
                .Select(b => new BookedSlotDto
                {
                    MoveInDate = b.MoveInDate,
                    MoveOutDate = b.MoveOutDate
                })
                .ToListAsync();

            return Ok(bookedSlots);
        }

        [HttpPost]
        [Authorize(Roles = "Customer")]
        public async Task<ActionResult<BookingDto>> CreateBooking(CreateBookingDto createDto)
        {
            var customerId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            var space = await _context.Listings
                .Include(s => s.SubCategory)
                .FirstOrDefaultAsync(s => s.Id == createDto.ListingId);

            if (space == null || space.Status != SpaceStatus.Active)
            {
                return BadRequest(new { message = "Listing is not available for booking." });
            }

            // 1. Dynamic Date Validation
            var today = DateTime.UtcNow.Date;
            bool isHourly = space.SubCategory.PricingUnit?.ToLower() == "hour";
            DateTime maxDate;
            string rangeMsg;

            if (isHourly)
            {
                maxDate = today.AddDays(7);
                rangeMsg = "tomorrow to the next 7 days";
                
                if (createDto.MoveInDate.Date <= today) // Must be at least tomorrow
                {
                    return BadRequest(new { message = $"Bookings are only allowed from {rangeMsg}." });
                }
            }
            else
            {
                maxDate = today.AddMonths(6);
                rangeMsg = "today to the next 6 months";
            }

            if (createDto.MoveInDate.Date < today || createDto.MoveInDate.Date > maxDate)
            {
                return BadRequest(new { message = $"Bookings are only allowed from {rangeMsg}." });
            }

            decimal totalAmount = 0;

            if (isHourly)
            {
                if (!createDto.MoveOutDate.HasValue || createDto.MoveOutDate <= createDto.MoveInDate)
                {
                    return BadRequest(new { message = "Invalid time slot selection." });
                }

                // 2. Overlap Check for Hourly Listings
                var hasOverlap = await _context.Bookings
                    .AnyAsync(b => b.SpaceId == createDto.ListingId &&
                                    b.Status != BookingStatus.Cancelled &&
                                    ((createDto.MoveInDate >= b.MoveInDate && createDto.MoveInDate < b.MoveOutDate) ||
                                     (createDto.MoveOutDate > b.MoveInDate && createDto.MoveOutDate <= b.MoveOutDate) ||
                                     (createDto.MoveInDate <= b.MoveInDate && createDto.MoveOutDate >= b.MoveOutDate)));

                if (hasOverlap)
                {
                    return BadRequest(new { message = "The selected time slot is already booked." });
                }

                // 3. Calculate Total Amount for Hourly
                var duration = (createDto.MoveOutDate.Value - createDto.MoveInDate).TotalHours;
                totalAmount = (decimal)duration * space.BasePrice;
            }
            else
            {
                // For daily/monthly, mark as booked globally for simplicity (existing logic)
                totalAmount = space.BasePrice + space.DepositAmount;
                space.Status = SpaceStatus.Booked;
            }

            var booking = new Booking
            {
                SpaceId = createDto.ListingId,
                CustomerId = customerId,
                MoveInDate = createDto.MoveInDate,
                MoveOutDate = createDto.MoveOutDate,
                SpecialRequests = createDto.SpecialRequests,
                TotalAmount = totalAmount,
                Status = BookingStatus.Pending
            };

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

        [HttpDelete("{id}")]
        [Authorize(Roles = "Customer")]
        public async Task<IActionResult> DeleteBooking(int id)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var booking = await _context.Bookings
                .Include(b => b.Space)
                .FirstOrDefaultAsync(b => b.BookingId == id && b.CustomerId == userId);

            if (booking == null) return NotFound();

            // If the booking is active (Pending or Confirmed), free up the space
            if (booking.Status == BookingStatus.Pending || booking.Status == BookingStatus.Confirmed)
            {
                booking.Space.Status = SpaceStatus.Active;
            }

            _context.Bookings.Remove(booking);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Booking deleted successfully." });
        }
    }
}
