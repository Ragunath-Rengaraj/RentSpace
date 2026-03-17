using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RentalBookingSystem.API.Data;
using RentalBookingSystem.API.DTOs;
using System.Linq;
using System.Threading.Tasks;

namespace RentalBookingSystem.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CategoriesController : ControllerBase
    {
        private readonly AppDbContext _context;

        public CategoriesController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetMainCategories()
        {
            var categories = await _context.Categories
                .Where(c => c.IsActive)
                .Select(c => new CategoryDto { Id = c.Id, Name = c.Name, IconUrl = c.IconUrl })
                .ToListAsync();

            return Ok(categories);
        }

        [HttpGet("{categoryId}/subcategories")]
        public async Task<IActionResult> GetSubCategories(int categoryId)
        {
            var subcategories = await _context.SubCategories
                .Where(s => s.CategoryId == categoryId)
                .Select(s => new SubCategoryDto { Id = s.Id, CategoryId = s.CategoryId, Name = s.Name, PricingUnit = s.PricingUnit })
                .ToListAsync();

            return Ok(subcategories);
        }
    }
}
