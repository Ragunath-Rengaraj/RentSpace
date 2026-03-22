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
            var customerId = GetUserId();

            var userBookings = await _context.Bookings
                .Include(b => b.Space)
                    .ThenInclude(l => l.SubCategory)
                .Include(b => b.Customer)
                .Where(b => b.CustomerId == customerId)
                .OrderByDescending(b => b.BookingDate)
                .ToListAsync();

            var bookingDtos = _mapper.Map<List<BookingDto>>(userBookings);
            return Ok(bookingDtos);
        }

        [HttpGet("vendor-bookings")]
        [Authorize(Roles = "Vendor")]
        public async Task<ActionResult<IEnumerable<BookingDto>>> GetVendorBookings()
        {
            var vendorId = GetUserId();

            var vendorBookings = await _context.Bookings
                .Include(b => b.Space)
                    .ThenInclude(l => l.SubCategory)
                .Include(b => b.Customer)
                .Where(b => b.Space.VendorId == vendorId)
                .OrderByDescending(b => b.BookingDate)
                .ToListAsync();

            var bookingDtos = _mapper.Map<List<BookingDto>>(vendorBookings);
            return Ok(bookingDtos);
        }

        [HttpGet("listing/{listingId}/booked-slots")]
        public async Task<ActionResult<IEnumerable<BookedSlotDto>>> GetBookedSlots(int listingId, [FromQuery] DateTime date)
        {
            // Broaden window to +/- 1 day to account for potential timezone overlaps 
            // the frontend will do the final precise filtering.
            var searchStart = date.Date.AddDays(-1);
            var searchEnd = date.Date.AddDays(2);
            Console.WriteLine($"[API] GetBookedSlots request ListingId: {listingId}, Received Date: {date:O}");

            var reservedSlots = await _context.Bookings
                .Where(b => b.SpaceId == listingId && 
                            b.Status != BookingStatus.Cancelled &&
                            b.MoveInDate < searchEnd && 
                            (b.MoveOutDate == null || b.MoveOutDate > searchStart))
                .Select(b => new BookedSlotDto
                {
                    MoveInDate = b.MoveInDate,
                    MoveOutDate = b.MoveOutDate
                })
                .ToListAsync();

            return Ok(reservedSlots);
        }

        [HttpPost]
        [Authorize(Roles = "Customer")]
        public async Task<ActionResult<BookingDto>> CreateBooking(CreateBookingDto bookingRequest)
        {
            Console.WriteLine($"[API] CreateBooking received. ListingId: {bookingRequest.ListingId}, MoveInDate: {bookingRequest.MoveInDate:O}, MoveOutDate: {bookingRequest.MoveOutDate:O}");

            var customerId = GetUserId();

            var requestedListing = await _context.Listings
                .Include(l => l.SubCategory)
                .FirstOrDefaultAsync(l => l.Id == bookingRequest.ListingId);

            if (requestedListing == null || requestedListing.Status != SpaceStatus.Active)
            {
                return BadRequest(new { message = "The requested listing is no longer available for booking." });
            }

            // Perform dynamic date validation based on category type
            var validationResult = ValidateBookingDates(requestedListing, bookingRequest.MoveInDate);
            if (!validationResult.IsValid)
            {
                return BadRequest(new { message = validationResult.ErrorMessage });
            }

            decimal totalCalculatedPrice = 0;
            bool isHourlyListing = requestedListing.SubCategory.PricingUnit?.ToLower() == "hour";

            if (isHourlyListing)
            {
                if (!bookingRequest.MoveOutDate.HasValue || bookingRequest.MoveOutDate <= bookingRequest.MoveInDate)
                {
                    return BadRequest(new { message = "Invalid duration. Please select a valid end time." });
                }

                // Check for overlapping bookings in the same time slot
                bool hasConflict = await CheckForSlotOverlap(bookingRequest);
                if (hasConflict)
                {
                    return BadRequest(new { message = "This time slot has already been reserved. Please choose another." });
                }

                var durationHours = (bookingRequest.MoveOutDate.Value - bookingRequest.MoveInDate).TotalHours;
                totalCalculatedPrice = (decimal)durationHours * requestedListing.BasePrice;
            }
            else
            {
                // Daily/Monthly listings follow a simpler 'exclusive lock' model for now
                totalCalculatedPrice = requestedListing.BasePrice + requestedListing.DepositAmount;
                requestedListing.Status = SpaceStatus.Booked;
            }

            var newBooking = new Booking
            {
                SpaceId = bookingRequest.ListingId,
                CustomerId = customerId,
                MoveInDate = bookingRequest.MoveInDate,
                MoveOutDate = bookingRequest.MoveOutDate,
                SpecialRequests = bookingRequest.SpecialRequests,
                TotalAmount = totalCalculatedPrice,
                Status = BookingStatus.Pending
            };

            _context.Bookings.Add(newBooking);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetMyBookings), new { id = newBooking.BookingId }, _mapper.Map<BookingDto>(newBooking));
        }

        [HttpPut("{id}/status")]
        [Authorize(Roles = "Vendor,Customer")]
        public async Task<IActionResult> UpdateBookingStatus(int id, [FromBody] UpdateBookingStatusDto statusUpdate)
        {
            var targetBooking = await _context.Bookings
                .Include(b => b.Space)
                .FirstOrDefaultAsync(b => b.BookingId == id);
                
            if (targetBooking == null) return NotFound(new { message = "Booking record not found." });

            var currentUserId = GetUserId();
            var currentUserRole = User.FindFirstValue(ClaimTypes.Role);

            // Customers are restricted to ONLY canceling their own bookings
            if (currentUserRole == "Customer")
            {
                if (statusUpdate.Status != BookingStatus.Cancelled || targetBooking.CustomerId != currentUserId)
                {
                    return Forbid();
                }
            }
            // Vendors can manage statuses for their own property bookings
            else if (currentUserRole == "Vendor")
            {
                if (targetBooking.Space.VendorId != currentUserId) return Forbid();
            }
            else
            {
                return Forbid();
            }

            targetBooking.Status = statusUpdate.Status;
            
            // Release the listing back to 'Active' status if the booking is finished or cancelled
            if (statusUpdate.Status == BookingStatus.Cancelled || statusUpdate.Status == BookingStatus.Completed)
            {
                targetBooking.Space.Status = SpaceStatus.Active;
            }

            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Customer")]
        public async Task<IActionResult> DeleteBooking(int id)
        {
            var currentUserId = GetUserId();
            var bookingToRemove = await _context.Bookings
                .Include(b => b.Space)
                .FirstOrDefaultAsync(b => b.BookingId == id && b.CustomerId == currentUserId);

            if (bookingToRemove == null) return NotFound();

            // Reset listing status if we're deleting an active/pending booking
            if (bookingToRemove.Status == BookingStatus.Pending || bookingToRemove.Status == BookingStatus.Confirmed)
            {
                bookingToRemove.Space.Status = SpaceStatus.Active;
            }

            _context.Bookings.Remove(bookingToRemove);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Booking has been successfully removed." });
        }

        #region Helper Methods

        private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        private (bool IsValid, string ErrorMessage) ValidateBookingDates(Listing listing, DateTime moveInDate)
        {
            var today = DateTime.UtcNow.Date;
            bool isHourly = listing.SubCategory.PricingUnit?.ToLower() == "hour";
            
            if (isHourly)
            {
                var maxLeadTime = today.AddDays(7);
                if (moveInDate.Date <= today || moveInDate.Date > maxLeadTime)
                {
                    return (false, "Hourly bookings must be scheduled between tomorrow and the next 7 days.");
                }
            }
            else
            {
                var maxLeadTime = today.AddMonths(6);
                if (moveInDate.Date < today || moveInDate.Date > maxLeadTime)
                {
                    return (false, "Standard bookings are allowed from today through the next 6 months.");
                }
            }

            return (true, string.Empty);
        }

        private async Task<bool> CheckForSlotOverlap(CreateBookingDto request)
        {
            return await _context.Bookings.AnyAsync(b => 
                b.SpaceId == request.ListingId &&
                b.Status != BookingStatus.Cancelled &&
                ((request.MoveInDate >= b.MoveInDate && request.MoveInDate < b.MoveOutDate) ||
                 (request.MoveOutDate > b.MoveInDate && request.MoveOutDate <= b.MoveOutDate) ||
                 (request.MoveInDate <= b.MoveInDate && request.MoveOutDate >= b.MoveOutDate)));
        }

        #endregion
    }
}
