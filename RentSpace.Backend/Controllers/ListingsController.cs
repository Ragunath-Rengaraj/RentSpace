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
                var query = _context.Listings
                    .Include(s => s.SubCategory)
                    .Include(s => s.Images)
                    .Include(s => s.Vendor)
                    .Include(s => s.Reviews)
                    .Where(s => s.Status == SpaceStatus.Active)
                    .AsQueryable();

                if (subCategoryId.HasValue)
                    query = query.Where(s => s.SubCategoryId == subCategoryId.Value);

                if (!string.IsNullOrWhiteSpace(city))
                    query = query.Where(s => s.City.ToLower().Contains(city.ToLower()));

                if (minPrice.HasValue)
                    query = query.Where(s => s.BasePrice >= minPrice.Value);

                if (maxPrice.HasValue)
                    query = query.Where(s => s.BasePrice <= maxPrice.Value);

                var totalCount = await query.CountAsync();

                var spaces = await query
                    .OrderByDescending(s => s.CreatedAt)
                    .Skip((pageNumber - 1) * pageSize)
                    .Take(pageSize)
                    .Select(s => new ListingSummaryDto
                    {
                        Id = s.Id,
                        Title = s.Title,
                        SubCategoryId = s.SubCategoryId,
                        SubCategoryName = s.SubCategory.Name,
                        PricingUnit = s.SubCategory.PricingUnit,
                        BasePrice = s.BasePrice,
                        City = s.City,
                        State = s.State,
                        AvailableFrom = s.AvailableFrom,
                        PrimaryImageUrl = s.Images.Where(i => i.IsPrimary).Select(i => i.ImageUrl).FirstOrDefault(),
                        AverageRating = s.Reviews.Any() ? s.Reviews.Average(r => r.Rating) : 0,
                        ReviewCount = s.Reviews.Count
                    })
                    .ToListAsync();

                return Ok(new
                {
                    data = spaces,
                    totalCount,
                    pageNumber,
                    pageSize,
                    totalPages = (int)Math.Ceiling((double)totalCount / pageSize)
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"GetListings Error: {ex.Message}");
                return StatusCode(500, new { message = "Failed to load listings." });
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ListingDto>> GetListing(int id)
        {
            var listing = await _context.Listings
                .Include(s => s.Vendor)
                .Include(s => s.SubCategory)
                .Include(s => s.Images)
                .Include(s => s.Amenities)
                .Include(s => s.Reviews)
                .ThenInclude(r => r.Customer)
                .FirstOrDefaultAsync(s => s.Id == id);

            if (listing == null) return NotFound();

            var dto = _mapper.Map<ListingDto>(listing);
            // Deserialize dynamic attributes to object
            if (!string.IsNullOrEmpty(listing.DynamicAttributes))
            {
                dto.DynamicAttributes = JsonSerializer.Deserialize<object>(listing.DynamicAttributes) ?? new { };
            }

            return Ok(dto);
        }

        [Authorize(Roles = "Vendor,Admin")]
        [HttpGet("my-listings")]
        public async Task<ActionResult<IEnumerable<ListingDto>>> GetMyListings()
        {
            var vendorId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            var listings = await _context.Listings
                .Include(s => s.SubCategory)
                .Include(s => s.Images)
                .Include(s => s.Amenities)
                .Include(s => s.Reviews)
                .Where(s => s.VendorId == vendorId)
                .OrderByDescending(s => s.CreatedAt)
                .ToListAsync();

            var dtos = _mapper.Map<List<ListingDto>>(listings);
            for(int i = 0; i < dtos.Count; i++)
            {
                var original = listings[i];
                if (!string.IsNullOrEmpty(original.DynamicAttributes))
                {
                    dtos[i].DynamicAttributes = JsonSerializer.Deserialize<object>(original.DynamicAttributes) ?? new { };
                }
            }

            return Ok(dtos);
        }

        [Authorize(Roles = "Vendor")]
        [HttpPost]
        public async Task<ActionResult<ListingDto>> CreateListing([FromBody] CreateListingDto createDto)
        {
            var listing = _mapper.Map<Listing>(createDto);
            listing.VendorId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            listing.Status = SpaceStatus.Active;
            
            // Serialize DynamicAttributes mapping
            if (createDto.DynamicAttributes != null)
            {
                listing.DynamicAttributes = JsonSerializer.Serialize(createDto.DynamicAttributes);
            }

            foreach (var amenityName in createDto.Amenities)
            {
                listing.Amenities.Add(new SpaceAmenity { AmenityName = amenityName });
            }

            _context.Listings.Add(listing);
            await _context.SaveChangesAsync();

            // Load subcategory for DTO mapping
            await _context.Entry(listing).Reference(l => l.SubCategory).LoadAsync();

            var dto = _mapper.Map<ListingDto>(listing);
            return CreatedAtAction(nameof(GetListing), new { id = listing.Id }, dto);
        }

        [Authorize(Roles = "Vendor,Admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateListing(int id, [FromBody] UpdateListingDto updateDto)
        {
            var listing = await _context.Listings
                .Include(s => s.Amenities)
                .FirstOrDefaultAsync(s => s.Id == id);

            if (listing == null) return NotFound();

            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var userRole = User.FindFirstValue(ClaimTypes.Role);

            if (listing.VendorId != userId && userRole != "Admin")
                return Forbid();

            _mapper.Map(updateDto, listing);
            listing.UpdatedAt = DateTime.UtcNow;

            if (updateDto.DynamicAttributes != null)
            {
                listing.DynamicAttributes = JsonSerializer.Serialize(updateDto.DynamicAttributes);
            }

            // Recreate amenities
            _context.SpaceAmenities.RemoveRange(listing.Amenities);
            foreach (var amenityName in updateDto.Amenities)
            {
                listing.Amenities.Add(new SpaceAmenity { AmenityName = amenityName });
            }

            await _context.SaveChangesAsync();
            return NoContent();
        }

        [Authorize(Roles = "Vendor,Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteListing(int id)
        {
            var listing = await _context.Listings.FindAsync(id);
            if (listing == null) return NotFound();

            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var userRole = User.FindFirstValue(ClaimTypes.Role);

            if (listing.VendorId != userId && userRole != "Admin")
                return Forbid();

            _context.Listings.Remove(listing);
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
                var file = model.File;
                var isPrimary = model.IsPrimary;

                // Validate listing exists
                var listing = await _context.Listings.Include(s => s.Images).FirstOrDefaultAsync(s => s.Id == id);
                if (listing == null) return NotFound(new { message = $"Listing with ID {id} not found." });

                // Verify ownership
                var vendorId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
                if (listing.VendorId != vendorId) return Forbid();

                // Validate file presence
                if (file == null || file.Length == 0)
                    return BadRequest(new { message = "No file was uploaded or file is empty." });

                // Validate file size (max 5MB)
                const long maxFileSize = 5 * 1024 * 1024;
                if (file.Length > maxFileSize)
                    return BadRequest(new { message = "File size exceeds the 5MB limit." });

                // Validate file type
                var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif", ".webp" };
                var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
                if (!allowedExtensions.Contains(extension))
                    return BadRequest(new { message = $"File type '{extension}' is not allowed. Use: {string.Join(", ", allowedExtensions)}" });

                // Ensure upload directory exists
                var folderPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "images");
                if (!Directory.Exists(folderPath)) Directory.CreateDirectory(folderPath);

                // Save file with unique name
                var fileName = $"{Guid.NewGuid()}{extension}";
                var filePath = Path.Combine(folderPath, fileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await file.CopyToAsync(stream);
                }

                Console.WriteLine($"Image saved to: {filePath}");

                // Update primary flag if needed
                if (isPrimary && listing.Images.Any())
                {
                    foreach (var img in listing.Images) img.IsPrimary = false;
                }

                var image = new SpaceImage
                {
                    SpaceId = id,
                    ImageUrl = $"/images/{fileName}",
                    IsPrimary = isPrimary || !listing.Images.Any()
                };

                _context.SpaceImages.Add(image);
                await _context.SaveChangesAsync();

                Console.WriteLine($"Image record saved: ID={image.ImageId}, ListingId={id}, URL={image.ImageUrl}");

                return Ok(_mapper.Map<SpaceImageDto>(image));
            }
            catch (Exception ex)
            {
                Console.WriteLine($"=== IMAGE UPLOAD ERROR ===");
                Console.WriteLine($"ListingId: {id}");
                Console.WriteLine($"Error: {ex.Message}");
                Console.WriteLine($"Inner: {ex.InnerException?.Message}");
                Console.WriteLine($"Stack: {ex.StackTrace}");
                return StatusCode(500, new { message = $"Image upload failed: {ex.InnerException?.Message ?? ex.Message}" });
            }
        }

        [Authorize(Roles = "Vendor")]
        [HttpDelete("{id}/images/{imageId}")]
        public async Task<IActionResult> DeleteImage(int id, int imageId)
        {
            var listing = await _context.Listings.FindAsync(id);
            if (listing == null) return NotFound();

            var vendorId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            if (listing.VendorId != vendorId) return Forbid();

            var image = await _context.SpaceImages.FirstOrDefaultAsync(i => i.ImageId == imageId && i.SpaceId == id);
            if (image == null) return NotFound();

            var filePath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", image.ImageUrl.TrimStart('/'));
            if (System.IO.File.Exists(filePath)) System.IO.File.Delete(filePath);

            _context.SpaceImages.Remove(image);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }

    public class FileUploadModel
    {
        public Microsoft.AspNetCore.Http.IFormFile File { get; set; } = null!;
        public bool IsPrimary { get; set; }
    }
}
