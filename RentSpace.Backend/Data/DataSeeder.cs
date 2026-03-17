using Microsoft.EntityFrameworkCore;
using RentalBookingSystem.API.Models;
using System.Linq;

namespace RentalBookingSystem.API.Data
{
    public static class DataSeeder
    {
        public static void Seed(AppDbContext context)
        {
            if (!context.Categories.Any())
            {
                var properties = new Category { Name = "Properties", IconUrl = "/icons/properties.png", IsActive = true };
                var sports = new Category { Name = "Sports / Activities", IconUrl = "/icons/sports.png", IsActive = true };
                var vehicles = new Category { Name = "Vehicles", IconUrl = "/icons/vehicles.png", IsActive = true };

                context.Categories.AddRange(properties, sports, vehicles);
                context.SaveChanges();

                var subcategories = new[]
                {
                    new SubCategory { CategoryId = properties.Id, Name = "House", PricingUnit = "Month" },
                    new SubCategory { CategoryId = properties.Id, Name = "Apartment", PricingUnit = "Month" },
                    new SubCategory { CategoryId = properties.Id, Name = "Warehouse", PricingUnit = "Month" },
                    new SubCategory { CategoryId = properties.Id, Name = "Shop", PricingUnit = "Month" },

                    new SubCategory { CategoryId = sports.Id, Name = "Cricket Turf", PricingUnit = "Hour" },
                    new SubCategory { CategoryId = sports.Id, Name = "Football Turf", PricingUnit = "Hour" },
                    new SubCategory { CategoryId = sports.Id, Name = "Swimming Pool", PricingUnit = "Hour" },
                    new SubCategory { CategoryId = sports.Id, Name = "Badminton Court", PricingUnit = "Hour" },

                    new SubCategory { CategoryId = vehicles.Id, Name = "Bike", PricingUnit = "Day" },
                    new SubCategory { CategoryId = vehicles.Id, Name = "Car", PricingUnit = "Day" },
                    new SubCategory { CategoryId = vehicles.Id, Name = "Lorry", PricingUnit = "Day" }
                };

                context.SubCategories.AddRange(subcategories);
                context.SaveChanges();
            }
            else
            {
                // Ensure specific updates for Sports / Activities are applied even if already seeded
                var sportsCategory = context.Categories.FirstOrDefault(c => c.Name == "Sports / Activities");
                if (sportsCategory != null)
                {
                    var sportsSubs = context.SubCategories.Where(sc => sc.CategoryId == sportsCategory.Id).ToList();
                    
                    // 1. Rename Football Ground -> Football Turf
                    var footballGround = sportsSubs.FirstOrDefault(sc => sc.Name == "Football Ground");
                    if (footballGround != null) footballGround.Name = "Football Turf";

                    // 2. Replace Basketball Court -> Badminton Court (Rename if exists)
                    var basketballCourt = sportsSubs.FirstOrDefault(sc => sc.Name == "Basketball Court");
                    if (basketballCourt != null) basketballCourt.Name = "Badminton Court";
                    else if (!sportsSubs.Any(sc => sc.Name == "Badminton Court"))
                    {
                        context.SubCategories.Add(new SubCategory { CategoryId = sportsCategory.Id, Name = "Badminton Court", PricingUnit = "Hour" });
                    }

                    // 3. Remove Volleyball Court
                    var volleyballCourt = sportsSubs.FirstOrDefault(sc => sc.Name == "Volleyball Court");
                    if (volleyballCourt != null) context.SubCategories.Remove(volleyballCourt);

                    context.SaveChanges();
                }
            }

            if (!context.Users.Any(u => u.Role == "Admin"))
            {
                var admin = new User
                {
                    FullName = "System Admin",
                    Email = "admin@rentspace.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
                    Role = "Admin",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                };
                context.Users.Add(admin);
                context.SaveChanges();
            }
        }
    }
}
