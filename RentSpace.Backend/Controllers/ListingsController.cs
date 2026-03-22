using AutoMapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RentalBookingSystem.API.Data;
using RentalBookingSystem.API.DTOs;
using RentalBookingSystem.API.Models;
using System.Text.Json;
using System.Security.Claims;
using System.Threading.Tasks;
using System.Linq;

namespace RentalBookingSystem.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ListingsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public ListingsController(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        [HttpGet]
        public async Task<IActionResult> GetListings(
            [FromQuery] int? subCategoryId,
            [FromQuery] string? city,
            [FromQuery] decimal? minPrice,
            [FromQuery] decimal? maxPrice,
            [FromQuery] int pageNumber = 1,
            [FromQuery] int pageSize = 9)
        {
            try
            {
                var listingsQuery = _context.Listings
                    .Include(l => l.SubCategory)
                    .Include(l => l.Images)
                    .Include(l => l.Vendor)
                    .Include(l => l.Reviews)
                    .Where(l => l.Status == SpaceStatus.Active)
                    .AsQueryable();

                // Apply filters if provided
                if (subCategoryId.HasValue)
                    listingsQuery = listingsQuery.Where(l => l.SubCategoryId == subCategoryId.Value);

                if (!string.IsNullOrWhiteSpace(city))
                    listingsQuery = listingsQuery.Where(l => l.City.ToLower().Contains(city.ToLower()));

                if (minPrice.HasValue)
                    listingsQuery = listingsQuery.Where(l => l.BasePrice >= minPrice.Value);

                if (maxPrice.HasValue)
                    listingsQuery = listingsQuery.Where(l => l.BasePrice <= maxPrice.Value);

                var totalCount = await listingsQuery.CountAsync();

                var listings = await listingsQuery
                    .OrderByDescending(l => l.CreatedAt)
                    .Skip((pageNumber - 1) * pageSize)
                    .Take(pageSize)
                    .Select(l => new ListingSummaryDto
                    {
                        Id = l.Id,
                        Title = l.Title,
                        SubCategoryId = l.SubCategoryId,
                        SubCategoryName = l.SubCategory.Name,
                        PricingUnit = l.SubCategory.PricingUnit,
                        BasePrice = l.BasePrice,
                        City = l.City,
                        State = l.State,
                        AvailableFrom = l.AvailableFrom,
                        PrimaryImageUrl = l.Images.Where(i => i.IsPrimary).Select(i => i.ImageUrl).FirstOrDefault(),
                        AverageRating = l.Reviews.Any() ? l.Reviews.Average(r => r.Rating) : 0,
                        ReviewCount = l.Reviews.Count
                    })
                    .ToListAsync();

                return Ok(new
                {
                    data = listings,
                    totalCount,
                    pageNumber,
                    pageSize,
                    totalPages = (int)Math.Ceiling((double)totalCount / pageSize)
                });
            }
            catch (Exception ex)
            {
                // TODO: Replace Console.WriteLine with a proper logging framework (Serilog/NLog)
                Console.WriteLine($"Error in GetListings: {ex.Message}");
                return StatusCode(500, new { message = "An internal error occurred while fetching listings." });
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ListingDto>> GetListing(int id)
        {
            var listing = await _context.Listings
                .Include(l => l.Vendor)
                .Include(l => l.SubCategory)
                .Include(l => l.Images)
                .Include(l => l.Amenities)
                .Include(l => l.Reviews)
                .ThenInclude(r => r.Customer)
                .FirstOrDefaultAsync(l => l.Id == id);

            if (listing == null) 
            {
                return NotFound(new { message = "Listing not found." });
            }

            var listingDto = _mapper.Map<ListingDto>(listing);
            
            // Map dynamic attributes if present
            if (!string.IsNullOrEmpty(listing.DynamicAttributes))
            {
                listingDto.DynamicAttributes = JsonSerializer.Deserialize<object>(listing.DynamicAttributes) ?? new { };
            }

            return Ok(listingDto);
        }

        [Authorize(Roles = "Vendor,Admin")]
        [HttpGet("my-listings")]
        public async Task<ActionResult<IEnumerable<ListingDto>>> GetMyListings()
        {
            var currentUserId = GetUserId();

            var myListings = await _context.Listings
                .Include(l => l.SubCategory)
                .Include(l => l.Images)
                .Include(l => l.Amenities)
                .Include(l => l.Reviews)
                .Where(l => l.VendorId == currentUserId)
                .OrderByDescending(l => l.CreatedAt)
                .ToListAsync();

            var listingDtos = _mapper.Map<List<ListingDto>>(myListings);
            
            // Attach deserialized dynamic attributes to each DTO
            for(int i = 0; i < listingDtos.Count; i++)
            {
                var originalListing = myListings[i];
                if (!string.IsNullOrEmpty(originalListing.DynamicAttributes))
                {
                    listingDtos[i].DynamicAttributes = JsonSerializer.Deserialize<object>(originalListing.DynamicAttributes) ?? new { };
                }
            }

            return Ok(listingDtos);
        }

        [Authorize(Roles = "Vendor")]
        [HttpPost]
        public async Task<ActionResult<ListingDto>> CreateListing([FromBody] CreateListingDto createDto)
        {
            var newListing = _mapper.Map<Listing>(createDto);
            newListing.VendorId = GetUserId();
            newListing.Status = SpaceStatus.Active;
            
            if (createDto.DynamicAttributes != null)
            {
                newListing.DynamicAttributes = JsonSerializer.Serialize(createDto.DynamicAttributes);
            }

            foreach (var amenityName in createDto.Amenities)
            {
                newListing.Amenities.Add(new SpaceAmenity { AmenityName = amenityName });
            }

            _context.Listings.Add(newListing);
            await _context.SaveChangesAsync();

            // Refresh the subcategory reference for the DTO
            await _context.Entry(newListing).Reference(l => l.SubCategory).LoadAsync();

            var resultDto = _mapper.Map<ListingDto>(newListing);
            return CreatedAtAction(nameof(GetListing), new { id = newListing.Id }, resultDto);
        }

        [Authorize(Roles = "Vendor,Admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateListing(int id, [FromBody] UpdateListingDto updateDto)
        {
            var existingListing = await _context.Listings
                .Include(l => l.Amenities)
                .FirstOrDefaultAsync(l => l.Id == id);

            if (existingListing == null) return NotFound();

            if (!IsAuthorized(existingListing))
                return Forbid();

            _mapper.Map(updateDto, existingListing);
            existingListing.UpdatedAt = DateTime.UtcNow;

            if (updateDto.DynamicAttributes != null)
            {
                existingListing.DynamicAttributes = JsonSerializer.Serialize(updateDto.DynamicAttributes);
            }

            // Sync amenities by replacing the collection
            _context.SpaceAmenities.RemoveRange(existingListing.Amenities);
            foreach (var amenityName in updateDto.Amenities)
            {
                existingListing.Amenities.Add(new SpaceAmenity { AmenityName = amenityName });
            }

            await _context.SaveChangesAsync();
            return NoContent();
        }

        [Authorize(Roles = "Vendor,Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteListing(int id)
        {
            var listingToDelete = await _context.Listings.FindAsync(id);
            if (listingToDelete == null) return NotFound();

            if (!IsAuthorized(listingToDelete))
                return Forbid();

            _context.Listings.Remove(listingToDelete);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [Authorize(Roles = "Vendor")]
        [HttpPost("{id}/images")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> UploadImage(int id, [FromForm] FileUploadModel model)
        {
            try
            {
                var uploadedFile = model.File;
                
                var listing = await _context.Listings.Include(l => l.Images).FirstOrDefaultAsync(l => l.Id == id);
                if (listing == null) return NotFound(new { message = "Listing not found." });

                if (!IsAuthorized(listing)) return Forbid();

                if (uploadedFile == null || uploadedFile.Length == 0)
                    return BadRequest(new { message = "No valid file received." });

                // Basic validation
                const long MaxSize = 5 * 1024 * 1024; // 5MB limit
                if (uploadedFile.Length > MaxSize)
                    return BadRequest(new { message = "File is too large. Max size allowed is 5MB." });

                var allowedTypes = new[] { ".jpg", ".jpeg", ".png", ".webp" };
                var fileExtension = Path.GetExtension(uploadedFile.FileName).ToLowerInvariant();
                if (!allowedTypes.Contains(fileExtension))
                    return BadRequest(new { message = "Invalid file type." });

                // Prepare file path
                var uploadDir = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "images");
                if (!Directory.Exists(uploadDir)) Directory.CreateDirectory(uploadDir);

                var uniqueFileName = $"{Guid.NewGuid()}{fileExtension}";
                var fullFilePath = Path.Combine(uploadDir, uniqueFileName);

                using (var stream = new FileStream(fullFilePath, FileMode.Create))
                {
                    await uploadedFile.CopyToAsync(stream);
                }

                // If this is set as primary, clear other primary flags
                if (model.IsPrimary && listing.Images.Any())
                {
                    foreach (var img in listing.Images) img.IsPrimary = false;
                }

                var newImage = new SpaceImage
                {
                    SpaceId = id,
                    ImageUrl = $"/images/{uniqueFileName}",
                    IsPrimary = model.IsPrimary || !listing.Images.Any()
                };

                _context.SpaceImages.Add(newImage);
                await _context.SaveChangesAsync();

                return Ok(_mapper.Map<SpaceImageDto>(newImage));
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Image Upload Failure: {ex.Message}");
                return StatusCode(500, new { message = "Failed to upload image. Please try again later." });
            }
        }

        [Authorize(Roles = "Vendor")]
        [HttpDelete("{id}/images/{imageId}")]
        public async Task<IActionResult> DeleteImage(int id, int imageId)
        {
            var listing = await _context.Listings.FindAsync(id);
            if (listing == null) return NotFound();

            if (!IsAuthorized(listing)) return Forbid();

            var imageToRemove = await _context.SpaceImages.FirstOrDefaultAsync(i => i.ImageId == imageId && i.SpaceId == id);
            if (imageToRemove == null) return NotFound();

            // Local file deletion
            var relativePath = imageToRemove.ImageUrl.TrimStart('/');
            var physicalPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", relativePath);
            if (System.IO.File.Exists(physicalPath)) System.IO.File.Delete(physicalPath);

            _context.SpaceImages.Remove(imageToRemove);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        #region Helper Methods

        private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        private bool IsAuthorized(Listing listing)
        {
            var userId = GetUserId();
            var userRole = User.FindFirstValue(ClaimTypes.Role);
            return listing.VendorId == userId || userRole == "Admin";
        }

        #endregion
    }

    public class FileUploadModel
    {
        public Microsoft.AspNetCore.Http.IFormFile File { get; set; } = null!;
        public bool IsPrimary { get; set; }
    }
}
