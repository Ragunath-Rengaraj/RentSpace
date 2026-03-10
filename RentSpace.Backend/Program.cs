using System.Text;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using RentalBookingSystem.API.Models;
using RentalBookingSystem.API.Data;
using System.Collections.Generic;
using System.Linq;

var builder = WebApplication.CreateBuilder(args);

// 1. DbContext Configuration
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseMySQL(
        connectionString!,
        mySqlOptions => mySqlOptions.EnableRetryOnFailure(
            maxRetryCount: 3,
            maxRetryDelay: TimeSpan.FromSeconds(5),
            errorNumbersToAdd: null
        )
    )
    .LogTo(Console.WriteLine, Microsoft.Extensions.Logging.LogLevel.Information)
    .EnableDetailedErrors()
);

// 2. JWT Authentication Configuration
var jwtSection = builder.Configuration.GetSection("Jwt");
var secretKey = jwtSection["Key"] ?? throw new InvalidOperationException("JWT Key is missing.");

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtSection["Issuer"],
        ValidAudience = jwtSection["Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey))
    };
});

// 3. Controllers & JSON Options
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });

builder.Services.AddAutoMapper(AppDomain.CurrentDomain.GetAssemblies());

// 4. CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngularDev",
        policy =>
        {
            policy.WithOrigins("http://localhost:4200")
                  .AllowAnyHeader()
                  .AllowAnyMethod();
        });
});

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseDeveloperExceptionPage();
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Global Exception Handler
app.Use(async (context, next) =>
{
    try
    {
        await next();
    }
    catch (Exception ex)
    {
        Console.WriteLine("=== UNHANDLED EXCEPTION ===");
        Console.WriteLine($"Message: {ex.Message}");
        Console.WriteLine($"Inner: {ex.InnerException?.Message}");
        Console.WriteLine($"Stack: {ex.StackTrace}");

        context.Response.StatusCode = 500;
        context.Response.ContentType = "application/json";
        await context.Response.WriteAsync(
            System.Text.Json.JsonSerializer.Serialize(new
            {
                message = ex.InnerException?.Message ?? ex.Message
            })
        );
    }
});

app.UseStaticFiles();
app.UseCors("AllowAngularDev");
app.UseAuthentication();
app.UseAuthorization();

// Seed test data
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    try 
    {
        context.Database.EnsureCreated();
        
        bool changes = false;
        var vendor = context.Users.FirstOrDefault(u => u.Email == "vendor@test.com");
        if (vendor == null)
        {
            var passVendor = BCrypt.Net.BCrypt.HashPassword("Test@123");
            vendor = new User
            {
                FullName = "Test Vendor",
                Email = "vendor@test.com",
                PasswordHash = passVendor,
                Role = "Vendor",
                PhoneNumber = "9999999999",
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            };
            context.Users.Add(vendor);
            changes = true;
        }
        else if (vendor.Role != "Vendor")
        {
            vendor.Role = "Vendor";
            changes = true;
        }

        var admin = context.Users.FirstOrDefault(u => u.Email == "admin@test.com");
        if (admin == null)
        {
            var passAdmin = BCrypt.Net.BCrypt.HashPassword("Admin@123");
            admin = new User
            {
                FullName = "System Admin",
                Email = "admin@test.com",
                PasswordHash = passAdmin,
                Role = "Admin",
                PhoneNumber = "0000000000",
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            };
            context.Users.Add(admin);
            changes = true;
        }
        else if (admin.Role != "Admin")
        {
            admin.Role = "Admin";
            changes = true;
        }

        if (changes)
        {
            context.SaveChanges();
        }

        // Migration: Convert any remaining 'CommercialSpace' to 'Office'
        // Using raw SQL because the Enum member is now gone from the C# model
        context.Database.ExecuteSqlRaw("UPDATE RentalSpaces SET Category = 'Office' WHERE Category = 'CommercialSpace'");

        // Re-fetch vendor after potential save to get the assigned UserId
        var seededVendor = context.Users.FirstOrDefault(u => u.Email == "vendor@test.com");
        if (seededVendor != null && context.RentalSpaces.Count() < 25)
        {
            int vid = seededVendor.UserId;
            var now = DateTime.UtcNow;
            var spaces = new List<RentalSpace>
            {
                // ── Apartment (5) ──────────────────────────────────────────
                new RentalSpace { VendorId=vid, Title="Cozy 2BHK Apartment", Category=SpaceCategory.Apartment,
                    Description="A well-lit 2BHK apartment perfect for small families or working couples. Comes with modern interiors and 24/7 security.",
                    RentAmount=18000, DepositAmount=54000, AreaSqFt=950, MaxOccupants=4,
                    Furnishing=FurnishingStatus.SemiFurnished, ParkingAvailable=true, PetFriendly=false,
                    Address="12, Rose Garden Colony", City="Pune", State="Maharashtra", Pincode="411001",
                    AvailableFrom=now, Status=SpaceStatus.Active, CreatedAt=now, UpdatedAt=now },

                new RentalSpace { VendorId=vid, Title="Modern Studio Apartment", Category=SpaceCategory.Apartment,
                    Description="Compact and stylish studio apartment ideal for single professionals. High-speed Wi-Fi and fully equipped kitchen included.",
                    RentAmount=12000, DepositAmount=36000, AreaSqFt=450, MaxOccupants=2,
                    Furnishing=FurnishingStatus.FullyFurnished, ParkingAvailable=false, PetFriendly=true,
                    Address="88, Tech Park Road", City="Bangalore", State="Karnataka", Pincode="560001",
                    AvailableFrom=now, Status=SpaceStatus.Active, CreatedAt=now, UpdatedAt=now },

                new RentalSpace { VendorId=vid, Title="Luxury 3BHK Apartment", Category=SpaceCategory.Apartment,
                    Description="Premium 3BHK apartment with modular kitchen, gym access, and a stunning city view. Perfect for families seeking comfort.",
                    RentAmount=35000, DepositAmount=105000, AreaSqFt=1600, MaxOccupants=6,
                    Furnishing=FurnishingStatus.FullyFurnished, ParkingAvailable=true, PetFriendly=true,
                    Address="5, Marina Heights", City="Mumbai", State="Maharashtra", Pincode="400001",
                    AvailableFrom=now, Status=SpaceStatus.Active, CreatedAt=now, UpdatedAt=now },

                new RentalSpace { VendorId=vid, Title="Budget 1BHK Apartment", Category=SpaceCategory.Apartment,
                    Description="Affordable 1BHK apartment close to public transport. Basic amenities and a peaceful neighbourhood.",
                    RentAmount=8500, DepositAmount=17000, AreaSqFt=550, MaxOccupants=2,
                    Furnishing=FurnishingStatus.Unfurnished, ParkingAvailable=false, PetFriendly=false,
                    Address="23, Gandhi Nagar", City="Hyderabad", State="Telangana", Pincode="500001",
                    AvailableFrom=now, Status=SpaceStatus.Active, CreatedAt=now, UpdatedAt=now },

                new RentalSpace { VendorId=vid, Title="Family Apartment with Garden View", Category=SpaceCategory.Apartment,
                    Description="Spacious 2BHK apartment overlooking a lush garden. Ideal for families who love open spaces and community living.",
                    RentAmount=22000, DepositAmount=66000, AreaSqFt=1100, MaxOccupants=5,
                    Furnishing=FurnishingStatus.SemiFurnished, ParkingAvailable=true, PetFriendly=true,
                    Address="9, Green Meadows", City="Chennai", State="Tamil Nadu", Pincode="600001",
                    AvailableFrom=now, Status=SpaceStatus.Active, CreatedAt=now, UpdatedAt=now },

                // ── Office (5) ─────────────────────────────────────────────
                new RentalSpace { VendorId=vid, Title="Corporate Office Space", Category=SpaceCategory.Office,
                    Description="Premium corporate office floor with conference rooms, reception area, and high-speed fibre internet. Ideal for established companies.",
                    RentAmount=85000, DepositAmount=255000, AreaSqFt=5000, MaxOccupants=50,
                    Furnishing=FurnishingStatus.FullyFurnished, ParkingAvailable=true, PetFriendly=false,
                    Address="SVB Tech Park, Tidel Park Road", City="Coimbatore", State="Tamil Nadu", Pincode="641014",
                    AvailableFrom=now, Status=SpaceStatus.Active, CreatedAt=now, UpdatedAt=now },

                new RentalSpace { VendorId=vid, Title="Startup Office Space", Category=SpaceCategory.Office,
                    Description="Affordable and vibrant office space designed for startups. Flexible lease options, open seating, and a collaborative environment.",
                    RentAmount=25000, DepositAmount=50000, AreaSqFt=800, MaxOccupants=15,
                    Furnishing=FurnishingStatus.SemiFurnished, ParkingAvailable=false, PetFriendly=true,
                    Address="14, Innovation Hub", City="Bangalore", State="Karnataka", Pincode="560034",
                    AvailableFrom=now, Status=SpaceStatus.Active, CreatedAt=now, UpdatedAt=now },

                new RentalSpace { VendorId=vid, Title="Co-working Office Space", Category=SpaceCategory.Office,
                    Description="Modern co-working space with hot desks, private pods, and meeting rooms. Community events and networking opportunities included.",
                    RentAmount=15000, DepositAmount=30000, AreaSqFt=1200, MaxOccupants=40,
                    Furnishing=FurnishingStatus.FullyFurnished, ParkingAvailable=true, PetFriendly=false,
                    Address="3rd Floor, CoWork Plaza", City="Mumbai", State="Maharashtra", Pincode="400051",
                    AvailableFrom=now, Status=SpaceStatus.Active, CreatedAt=now, UpdatedAt=now },

                new RentalSpace { VendorId=vid, Title="IT Company Office Suite", Category=SpaceCategory.Office,
                    Description="Dedicated office suite for IT companies. Offers server room space, 24/7 access, and generator backup.",
                    RentAmount=60000, DepositAmount=180000, AreaSqFt=3000, MaxOccupants=30,
                    Furnishing=FurnishingStatus.SemiFurnished, ParkingAvailable=true, PetFriendly=false,
                    Address="Cyber Gateway, HITEC City", City="Hyderabad", State="Telangana", Pincode="500081",
                    AvailableFrom=now, Status=SpaceStatus.Active, CreatedAt=now, UpdatedAt=now },

                new RentalSpace { VendorId=vid, Title="Premium Office Floor", Category=SpaceCategory.Office,
                    Description="Entire premium office floor with panoramic views, executive cabins, and a fully stocked pantry. Ideal for large enterprises.",
                    RentAmount=150000, DepositAmount=450000, AreaSqFt=10000, MaxOccupants=100,
                    Furnishing=FurnishingStatus.FullyFurnished, ParkingAvailable=true, PetFriendly=false,
                    Address="One Business Square, Sector 18", City="Noida", State="Uttar Pradesh", Pincode="201301",
                    AvailableFrom=now, Status=SpaceStatus.Active, CreatedAt=now, UpdatedAt=now },

                // ── House (5) ──────────────────────────────────────────────
                new RentalSpace { VendorId=vid, Title="Independent 2BHK House", Category=SpaceCategory.House,
                    Description="Independent house in a quiet gated community. Features a private terrace and kids' play area nearby.",
                    RentAmount=20000, DepositAmount=60000, AreaSqFt=1200, MaxOccupants=5,
                    Furnishing=FurnishingStatus.SemiFurnished, ParkingAvailable=true, PetFriendly=true,
                    Address="47, Lotus Street", City="Jaipur", State="Rajasthan", Pincode="302001",
                    AvailableFrom=now, Status=SpaceStatus.Active, CreatedAt=now, UpdatedAt=now },

                new RentalSpace { VendorId=vid, Title="Luxury 3BHK Villa", Category=SpaceCategory.House,
                    Description="Stunning 3BHK villa with private pool, landscaped garden, and high-end interiors. A dream home for discerning tenants.",
                    RentAmount=65000, DepositAmount=195000, AreaSqFt=3500, MaxOccupants=8,
                    Furnishing=FurnishingStatus.FullyFurnished, ParkingAvailable=true, PetFriendly=true,
                    Address="Prestige Palm Meadows", City="Bangalore", State="Karnataka", Pincode="560066",
                    AvailableFrom=now, Status=SpaceStatus.Active, CreatedAt=now, UpdatedAt=now },

                new RentalSpace { VendorId=vid, Title="Spacious Family House", Category=SpaceCategory.House,
                    Description="Large family house with 4 bedrooms, spacious living area, and a separate servant quarter. Located in a family-friendly area.",
                    RentAmount=30000, DepositAmount=90000, AreaSqFt=2500, MaxOccupants=10,
                    Furnishing=FurnishingStatus.SemiFurnished, ParkingAvailable=true, PetFriendly=true,
                    Address="12, Shanti Nagar", City="Lucknow", State="Uttar Pradesh", Pincode="226001",
                    AvailableFrom=now, Status=SpaceStatus.Active, CreatedAt=now, UpdatedAt=now },

                new RentalSpace { VendorId=vid, Title="Budget 2BHK House", Category=SpaceCategory.House,
                    Description="Affordable and well-maintained house near schools and markets. Basic furnishings available. Ideal for families on a budget.",
                    RentAmount=12000, DepositAmount=24000, AreaSqFt=900, MaxOccupants=4,
                    Furnishing=FurnishingStatus.Unfurnished, ParkingAvailable=false, PetFriendly=false,
                    Address="78, Nehru Colony", City="Bhopal", State="Madhya Pradesh", Pincode="462001",
                    AvailableFrom=now, Status=SpaceStatus.Active, CreatedAt=now, UpdatedAt=now },

                new RentalSpace { VendorId=vid, Title="Garden House with Lawn", Category=SpaceCategory.House,
                    Description="Charming 3BHK house with a private lawn and vegetable garden. Perfect for nature-loving families.",
                    RentAmount=28000, DepositAmount=84000, AreaSqFt=2000, MaxOccupants=6,
                    Furnishing=FurnishingStatus.SemiFurnished, ParkingAvailable=true, PetFriendly=true,
                    Address="6, Palm Avenue", City="Pune", State="Maharashtra", Pincode="411007",
                    AvailableFrom=now, Status=SpaceStatus.Active, CreatedAt=now, UpdatedAt=now },

                // ── Shop (5) ───────────────────────────────────────────────
                new RentalSpace { VendorId=vid, Title="Prime Retail Shop Space", Category=SpaceCategory.Shop,
                    Description="High-footfall retail shop on a busy commercial street. Ground floor with large glass frontage. Ideal for fashion or electronics.",
                    RentAmount=45000, DepositAmount=135000, AreaSqFt=800, MaxOccupants=20,
                    Furnishing=FurnishingStatus.Unfurnished, ParkingAvailable=false, PetFriendly=false,
                    Address="MG Road, Commercial Zone", City="Ahmedabad", State="Gujarat", Pincode="380001",
                    AvailableFrom=now, Status=SpaceStatus.Active, CreatedAt=now, UpdatedAt=now },

                new RentalSpace { VendorId=vid, Title="Mall Shop Unit", Category=SpaceCategory.Shop,
                    Description="Premium shop unit inside a busy shopping mall with high daily footfall. Suitable for branded retail or food outlets.",
                    RentAmount=75000, DepositAmount=225000, AreaSqFt=600, MaxOccupants=15,
                    Furnishing=FurnishingStatus.SemiFurnished, ParkingAvailable=true, PetFriendly=false,
                    Address="Orion Mall, Rajajinagar", City="Bangalore", State="Karnataka", Pincode="560010",
                    AvailableFrom=now, Status=SpaceStatus.Active, CreatedAt=now, UpdatedAt=now },

                new RentalSpace { VendorId=vid, Title="Street-Level Corner Shop", Category=SpaceCategory.Shop,
                    Description="Eye-catching corner shop at a busy intersection. Great for grocery stores, pharmacies, or quick-service restaurants.",
                    RentAmount=22000, DepositAmount=66000, AreaSqFt=400, MaxOccupants=10,
                    Furnishing=FurnishingStatus.Unfurnished, ParkingAvailable=false, PetFriendly=false,
                    Address="Gandhi Bazaar Junction", City="Mysore", State="Karnataka", Pincode="570001",
                    AvailableFrom=now, Status=SpaceStatus.Active, CreatedAt=now, UpdatedAt=now },

                new RentalSpace { VendorId=vid, Title="Small Business Shop", Category=SpaceCategory.Shop,
                    Description="Compact shop unit perfect for small businesses like tailoring, repair services, or stationery. Reasonable rent with long-term lease options.",
                    RentAmount=12000, DepositAmount=36000, AreaSqFt=250, MaxOccupants=5,
                    Furnishing=FurnishingStatus.Unfurnished, ParkingAvailable=false, PetFriendly=false,
                    Address="Nehru Market, Block 4", City="Nagpur", State="Maharashtra", Pincode="440001",
                    AvailableFrom=now, Status=SpaceStatus.Active, CreatedAt=now, UpdatedAt=now },

                new RentalSpace { VendorId=vid, Title="Food Court Shop Stall", Category=SpaceCategory.Shop,
                    Description="Ready-to-operate food stall in a popular food court. Commercial kitchen setup available. Ideal for cloud kitchens or food franchises.",
                    RentAmount=30000, DepositAmount=90000, AreaSqFt=350, MaxOccupants=8,
                    Furnishing=FurnishingStatus.FullyFurnished, ParkingAvailable=true, PetFriendly=false,
                    Address="Phoenix Palassio, Ground Floor", City="Lucknow", State="Uttar Pradesh", Pincode="226010",
                    AvailableFrom=now, Status=SpaceStatus.Active, CreatedAt=now, UpdatedAt=now },

                // ── Warehouse (5) ──────────────────────────────────────────
                new RentalSpace { VendorId=vid, Title="General Storage Warehouse", Category=SpaceCategory.Warehouse,
                    Description="Large storage warehouse with loading docks, 24/7 CCTV, and easy highway access. Suitable for e-commerce and FMCG storage.",
                    RentAmount=55000, DepositAmount=110000, AreaSqFt=8000, MaxOccupants=20,
                    Furnishing=FurnishingStatus.Unfurnished, ParkingAvailable=true, PetFriendly=false,
                    Address="MIDC Industrial Area, Phase 2", City="Pune", State="Maharashtra", Pincode="411019",
                    AvailableFrom=now, Status=SpaceStatus.Active, CreatedAt=now, UpdatedAt=now },

                new RentalSpace { VendorId=vid, Title="Industrial Warehouse Unit", Category=SpaceCategory.Warehouse,
                    Description="Heavy-duty industrial warehouse with 12-metre ceiling height, crane provision, and three-phase power. Ideal for manufacturing.",
                    RentAmount=90000, DepositAmount=270000, AreaSqFt=15000, MaxOccupants=50,
                    Furnishing=FurnishingStatus.Unfurnished, ParkingAvailable=true, PetFriendly=false,
                    Address="SIDCO Industrial Estate", City="Chennai", State="Tamil Nadu", Pincode="600098",
                    AvailableFrom=now, Status=SpaceStatus.Active, CreatedAt=now, UpdatedAt=now },

                new RentalSpace { VendorId=vid, Title="Logistics & Distribution Hub", Category=SpaceCategory.Warehouse,
                    Description="Purpose-built logistics warehouse near the national highway. Multi-temperature zones and automated sorting infrastructure.",
                    RentAmount=120000, DepositAmount=360000, AreaSqFt=20000, MaxOccupants=80,
                    Furnishing=FurnishingStatus.SemiFurnished, ParkingAvailable=true, PetFriendly=false,
                    Address="NH-48, Logistics Park", City="Delhi", State="Delhi", Pincode="110037",
                    AvailableFrom=now, Status=SpaceStatus.Active, CreatedAt=now, UpdatedAt=now },

                new RentalSpace { VendorId=vid, Title="Small Storage Unit", Category=SpaceCategory.Warehouse,
                    Description="Affordable small storage unit ideal for personal storage, excess inventory, or archive keeping. Month-to-month lease available.",
                    RentAmount=8000, DepositAmount=16000, AreaSqFt=500, MaxOccupants=5,
                    Furnishing=FurnishingStatus.Unfurnished, ParkingAvailable=false, PetFriendly=false,
                    Address="City Storage Park, Ring Road", City="Bhopal", State="Madhya Pradesh", Pincode="462016",
                    AvailableFrom=now, Status=SpaceStatus.Active, CreatedAt=now, UpdatedAt=now },

                new RentalSpace { VendorId=vid, Title="Cold Storage Warehouse", Category=SpaceCategory.Warehouse,
                    Description="Temperature-controlled cold storage warehouse suitable for pharmaceuticals, dairy, and perishable food items. 24/7 monitoring.",
                    RentAmount=70000, DepositAmount=210000, AreaSqFt=6000, MaxOccupants=15,
                    Furnishing=FurnishingStatus.FullyFurnished, ParkingAvailable=true, PetFriendly=false,
                    Address="Verna Industrial Estate", City="Goa", State="Goa", Pincode="403722",
                    AvailableFrom=now, Status=SpaceStatus.Active, CreatedAt=now, UpdatedAt=now },
            };

            context.RentalSpaces.AddRange(spaces);
            context.SaveChanges();
            Console.WriteLine($"[Seed] Inserted {spaces.Count} sample rental spaces.");
        }
    }
    catch (Exception ex)
    {
        Console.WriteLine($"Seeding Error: {ex.Message}");
    }
}


app.MapControllers();

app.Run();
