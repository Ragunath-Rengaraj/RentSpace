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
    public class SpacesController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public SpacesController(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        [HttpGet]
        public async Task<IActionResult> GetSpaces(
            [FromQuery] string? city,
            [FromQuery] string? category,
            [FromQuery] decimal? minRent,
            [FromQuery] decimal? maxRent,
            [FromQuery] string? furnishing,
            [FromQuery] bool? parkingAvailable,
            [FromQuery] bool? petFriendly,
            [FromQuery] int pageNumber = 1,
            [FromQuery] int pageSize = 9)
        {
            try
            {
                var query = _context.RentalSpaces
                    .Include(s => s.Images)
                    .Include(s => s.Vendor)
                    .Include(s => s.Reviews)
                    .Where(s => s.Status == SpaceStatus.Active)
                    .AsQueryable();

                if (!string.IsNullOrWhiteSpace(city))
                    query = query.Where(s => s.City.ToLower().Contains(city.ToLower()));

                if (!string.IsNullOrWhiteSpace(category) && Enum.TryParse<SpaceCategory>(category, true, out var catEnum))
                    query = query.Where(s => s.Category == catEnum);

                if (minRent.HasValue)
                    query = query.Where(s => s.RentAmount >= minRent.Value);

                if (maxRent.HasValue)
                    query = query.Where(s => s.RentAmount <= maxRent.Value);

                if (!string.IsNullOrWhiteSpace(furnishing) && Enum.TryParse<FurnishingStatus>(furnishing, true, out var furnEnum))
                    query = query.Where(s => s.Furnishing == furnEnum);

                if (parkingAvailable.HasValue)
                    query = query.Where(s => s.ParkingAvailable == parkingAvailable.Value);

                if (petFriendly.HasValue)
                    query = query.Where(s => s.PetFriendly == petFriendly.Value);

                var totalCount = await query.CountAsync();

                var spaces = await query
                    .OrderByDescending(s => s.CreatedAt)
                    .Skip((pageNumber - 1) * pageSize)
                    .Take(pageSize)
                    .Select(s => new SpaceListDto
                    {
                        SpaceId = s.SpaceId,
                        Title = s.Title,
                        Category = s.Category,
                        RentAmount = s.RentAmount,
                        City = s.City,
                        State = s.State,
                        Furnishing = s.Furnishing,
                        AreaSqFt = s.AreaSqFt,
                        ParkingAvailable = s.ParkingAvailable,
                        PetFriendly = s.PetFriendly,
                        AvailableFrom = s.AvailableFrom,
                        PrimaryImageUrl = s.Images.Where(i => i.IsPrimary).Select(i => i.ImageUrl).FirstOrDefault(),
                        MaxOccupants = s.MaxOccupants,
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
                Console.WriteLine($"GetSpaces Error: {ex.Message}");
                if (ex.InnerException != null)
                    Console.WriteLine($"Inner: {ex.InnerException.Message}");
                return StatusCode(500, new { message = "Failed to load spaces. " + (ex.InnerException?.Message ?? ex.Message) });
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<SpaceDto>> GetSpace(int id)
        {
            var space = await _context.RentalSpaces
                .Include(s => s.Vendor)
                .Include(s => s.Images)
                .Include(s => s.Amenities)
                .Include(s => s.Reviews)
                .ThenInclude(r => r.Customer)
                .FirstOrDefaultAsync(s => s.SpaceId == id);

            if (space == null) return NotFound();

            var dto = _mapper.Map<SpaceDto>(space);
            return Ok(dto);
        }

        [Authorize(Roles = "Vendor,Admin")]
        [HttpGet("my-spaces")]
        public async Task<ActionResult<IEnumerable<SpaceDto>>> GetMySpaces()
        {
            var vendorId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            var spaces = await _context.RentalSpaces
                .Include(s => s.Images)
                .Include(s => s.Amenities)
                .Include(s => s.Reviews)
                .Where(s => s.VendorId == vendorId)
                .OrderByDescending(s => s.CreatedAt)
                .ToListAsync();

            return Ok(_mapper.Map<List<SpaceDto>>(spaces));
        }

        [Authorize(Roles = "Vendor")]
        [HttpPost]
        public async Task<ActionResult<SpaceDto>> CreateSpace(CreateSpaceDto createDto)
        {
            var space = _mapper.Map<RentalSpace>(createDto);
            space.VendorId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            space.Status = SpaceStatus.Active;
            
            foreach (var amenityName in createDto.Amenities)
            {
                space.Amenities.Add(new SpaceAmenity { AmenityName = amenityName });
            }

            _context.RentalSpaces.Add(space);
            await _context.SaveChangesAsync();

            var dto = _mapper.Map<SpaceDto>(space);
            return CreatedAtAction(nameof(GetSpace), new { id = space.SpaceId }, dto);
        }

        [Authorize(Roles = "Vendor,Admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateSpace(int id, UpdateSpaceDto updateDto)
        {
            var space = await _context.RentalSpaces
                .Include(s => s.Amenities)
                .FirstOrDefaultAsync(s => s.SpaceId == id);

            if (space == null) return NotFound();

            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var userRole = User.FindFirstValue(ClaimTypes.Role);

            if (space.VendorId != userId && userRole != "Admin")
                return Forbid();

            _mapper.Map(updateDto, space);
            space.UpdatedAt = DateTime.UtcNow;

            // Recreate amenities
            _context.SpaceAmenities.RemoveRange(space.Amenities);
            foreach (var amenityName in updateDto.Amenities)
            {
                space.Amenities.Add(new SpaceAmenity { AmenityName = amenityName });
            }

            await _context.SaveChangesAsync();
            return NoContent();
        }

        [Authorize(Roles = "Vendor,Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteSpace(int id)
        {
            var space = await _context.RentalSpaces.FindAsync(id);
            if (space == null) return NotFound();

            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var userRole = User.FindFirstValue(ClaimTypes.Role);

            if (space.VendorId != userId && userRole != "Admin")
                return Forbid();

            _context.RentalSpaces.Remove(space);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [Authorize(Roles = "Vendor")]
        [HttpPost("{id}/images")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> UploadImage(int id, [FromForm] FileUploadModel model)
        {
            var file = model.File;
            var isPrimary = model.IsPrimary;
            var space = await _context.RentalSpaces.Include(s => s.Images).FirstOrDefaultAsync(s => s.SpaceId == id);
            if (space == null) return NotFound();

            var vendorId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            if (space.VendorId != vendorId) return Forbid();

            if (file == null || file.Length == 0) return BadRequest("Invalid file.");

            var folderPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "images");
            if (!Directory.Exists(folderPath)) Directory.CreateDirectory(folderPath);

            var fileName = Guid.NewGuid().ToString() + Path.GetExtension(file.FileName);
            var filePath = Path.Combine(folderPath, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            if (isPrimary && space.Images.Any())
            {
                foreach (var img in space.Images) img.IsPrimary = false;
            }

            var image = new SpaceImage
            {
                SpaceId = id,
                ImageUrl = $"/images/{fileName}",
                IsPrimary = isPrimary || !space.Images.Any()
            };

            _context.SpaceImages.Add(image);
            await _context.SaveChangesAsync();

            return Ok(_mapper.Map<SpaceImageDto>(image));
        }

        [Authorize(Roles = "Vendor")]
        [HttpDelete("{id}/images/{imageId}")]
        public async Task<IActionResult> DeleteImage(int id, int imageId)
        {
            var space = await _context.RentalSpaces.FindAsync(id);
            if (space == null) return NotFound();

            var vendorId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            if (space.VendorId != vendorId) return Forbid();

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
        public IFormFile File { get; set; } = null!;
        public bool IsPrimary { get; set; }
    }
}
