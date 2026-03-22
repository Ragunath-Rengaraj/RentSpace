using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using RentalBookingSystem.API.Data;
using RentalBookingSystem.API.DTOs;
using RentalBookingSystem.API.Models;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;

namespace RentalBookingSystem.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _config;

        public AuthController(AppDbContext context, IConfiguration config)
        {
            _context = context;
            _config = config;
        }

        /**
         * Registers a new user account.
         */
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterDto registerRequest)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(new { message = "Registration data is invalid.", errors = ModelState });

                // Check for existing users with the same email
                var existingUser = await _context.Users
                    .FirstOrDefaultAsync(u => u.Email == registerRequest.Email.ToLower().Trim());

                if (existingUser != null)
                {
                    return Conflict(new { message = "An account with this email address already exists." });
                }

                // Hash the password before storing
                // TODO: Consider using a configurable work factor for hashing
                var passwordHash = BCrypt.Net.BCrypt.HashPassword(registerRequest.Password);

                var newUser = new User
                {
                    FullName = registerRequest.FullName.Trim(),
                    Email = registerRequest.Email.ToLower().Trim(),
                    PasswordHash = passwordHash,
                    PhoneNumber = registerRequest.PhoneNumber?.Trim(),
                    Role = registerRequest.Role,
                    CreatedAt = DateTime.UtcNow,
                    IsActive = true
                };

                _context.Users.Add(newUser);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Registration successful. You can now log in." });
            }
            catch (Exception)
            {
                // Internal error details should ideally be logged to a file/database
                return StatusCode(500, new { message = "An unexpected error occurred during registration. Please try again later." });
            }
        }

        /**
         * Authenticates a user and returns a JWT token.
         */
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest loginRequest)
        {
            var user = await _context.Users.SingleOrDefaultAsync(u => u.Email == loginRequest.Email);
            
            // Validate credentials
            if (user == null || !BCrypt.Net.BCrypt.Verify(loginRequest.Password, user.PasswordHash))
            {
                return Unauthorized(new { message = "Invalid email or password." });
            }

            // Check if account status is active
            if (!user.IsActive)
            {
                return Unauthorized(new { message = "Your account has been deactivated. Please contact support." });
            }

            var token = GenerateJwtToken(user);

            return Ok(new AuthResponse
            {
                UserId = user.UserId,
                FullName = user.FullName,
                Email = user.Email,
                Role = user.Role,
                Token = token
            });
        }

        private string GenerateJwtToken(User user)
        {
            var jwtConfig = _config.GetSection("Jwt");
            var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtConfig["Key"]!));
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            var userClaims = new[]
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.UserId.ToString()),
                new Claim(JwtRegisteredClaimNames.Email, user.Email),
                new Claim(ClaimTypes.Name, user.FullName),
                new Claim(ClaimTypes.Role, user.Role.ToString()),
                new Claim("userId", user.UserId.ToString())
            };

            var expirationDays = int.Parse(jwtConfig["ExpiryDays"] ?? "7");

            var tokenDescriptor = new JwtSecurityToken(
                issuer: jwtConfig["Issuer"],
                audience: jwtConfig["Audience"],
                claims: userClaims,
                expires: DateTime.UtcNow.AddDays(expirationDays),
                signingCredentials: credentials);

            return new JwtSecurityTokenHandler().WriteToken(tokenDescriptor);
        }
    }
}
