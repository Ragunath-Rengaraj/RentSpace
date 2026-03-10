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
    public class ReviewsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public ReviewsController(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        [HttpGet("space/{spaceId}")]
        public async Task<ActionResult<IEnumerable<ReviewDto>>> GetSpaceReviews(int spaceId)
        {
            var reviews = await _context.Reviews
                .Include(r => r.Customer)
                .Where(r => r.SpaceId == spaceId)
                .OrderByDescending(r => r.CreatedAt)
                .ToListAsync();

            return Ok(_mapper.Map<List<ReviewDto>>(reviews));
        }

        [HttpPost]
        [Authorize(Roles = "Customer")]
        public async Task<ActionResult<ReviewDto>> CreateReview(CreateReviewDto createDto)
        {
            var customerId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            // Check if customer has a completed booking for this space
            var hasBooking = await _context.Bookings
                .AnyAsync(b => b.SpaceId == createDto.SpaceId && b.CustomerId == customerId && b.Status == BookingStatus.Completed);

            if (!hasBooking)
            {
                return BadRequest("You can only review a space after a completed booking.");
            }

            var existingReview = await _context.Reviews
                .AnyAsync(r => r.SpaceId == createDto.SpaceId && r.CustomerId == customerId);

            if (existingReview)
            {
                return BadRequest("You have already reviewed this space.");
            }

            var review = _mapper.Map<Review>(createDto);
            review.CustomerId = customerId;

            _context.Reviews.Add(review);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetSpaceReviews), new { spaceId = review.SpaceId }, _mapper.Map<ReviewDto>(review));
        }
    }
}
