using System;
using Microsoft.EntityFrameworkCore.Migrations;
using MySql.EntityFrameworkCore.Metadata;

#nullable disable

namespace RentalBookingSystem.API.Migrations
{
    /// <inheritdoc />
    public partial class AddHierarchicalCategories : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Bookings_RentalSpaces_SpaceId",
                table: "Bookings");

            migrationBuilder.DropForeignKey(
                name: "FK_Reviews_RentalSpaces_SpaceId",
                table: "Reviews");

            migrationBuilder.DropForeignKey(
                name: "FK_SpaceAmenities_RentalSpaces_SpaceId",
                table: "SpaceAmenities");

            migrationBuilder.DropForeignKey(
                name: "FK_SpaceImages_RentalSpaces_SpaceId",
                table: "SpaceImages");

            migrationBuilder.DropTable(
                name: "RentalSpaces");

            migrationBuilder.CreateTable(
                name: "Categories",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySQL:ValueGenerationStrategy", MySQLValueGenerationStrategy.IdentityColumn),
                    Name = table.Column<string>(type: "varchar(100)", maxLength: 100, nullable: false),
                    IconUrl = table.Column<string>(type: "varchar(255)", maxLength: 255, nullable: false),
                    IsActive = table.Column<bool>(type: "tinyint(1)", nullable: false, defaultValue: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Categories", x => x.Id);
                })
                .Annotation("MySQL:Charset", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "SubCategories",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySQL:ValueGenerationStrategy", MySQLValueGenerationStrategy.IdentityColumn),
                    CategoryId = table.Column<int>(type: "int", nullable: false),
                    Name = table.Column<string>(type: "varchar(100)", maxLength: 100, nullable: false),
                    PricingUnit = table.Column<string>(type: "varchar(20)", maxLength: 20, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SubCategories", x => x.Id);
                    table.ForeignKey(
                        name: "FK_SubCategories_Categories_CategoryId",
                        column: x => x.CategoryId,
                        principalTable: "Categories",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySQL:Charset", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "Listings",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySQL:ValueGenerationStrategy", MySQLValueGenerationStrategy.IdentityColumn),
                    VendorId = table.Column<int>(type: "int", nullable: false),
                    SubCategoryId = table.Column<int>(type: "int", nullable: false),
                    Title = table.Column<string>(type: "varchar(200)", maxLength: 200, nullable: false),
                    Description = table.Column<string>(type: "longtext", nullable: false),
                    BasePrice = table.Column<decimal>(type: "decimal(10,2)", nullable: false),
                    DepositAmount = table.Column<decimal>(type: "decimal(10,2)", nullable: false),
                    Address = table.Column<string>(type: "varchar(300)", maxLength: 300, nullable: false),
                    City = table.Column<string>(type: "varchar(100)", maxLength: 100, nullable: false),
                    State = table.Column<string>(type: "varchar(100)", maxLength: 100, nullable: false),
                    Pincode = table.Column<string>(type: "varchar(10)", maxLength: 10, nullable: false),
                    Latitude = table.Column<double>(type: "double", nullable: true),
                    Longitude = table.Column<double>(type: "double", nullable: true),
                    AvailableFrom = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    AvailableUntil = table.Column<DateTime>(type: "datetime(6)", nullable: true),
                    Status = table.Column<string>(type: "varchar(20)", nullable: false, defaultValue: "Active"),
                    DynamicAttributes = table.Column<string>(type: "json", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime", nullable: false, defaultValueSql: "CURRENT_TIMESTAMP"),
                    UpdatedAt = table.Column<DateTime>(type: "datetime", nullable: false, defaultValueSql: "CURRENT_TIMESTAMP")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Listings", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Listings_SubCategories_SubCategoryId",
                        column: x => x.SubCategoryId,
                        principalTable: "SubCategories",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Listings_Users_VendorId",
                        column: x => x.VendorId,
                        principalTable: "Users",
                        principalColumn: "UserId",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySQL:Charset", "utf8mb4");

            migrationBuilder.CreateIndex(
                name: "IX_Listings_SubCategoryId",
                table: "Listings",
                column: "SubCategoryId");

            migrationBuilder.CreateIndex(
                name: "IX_Listings_VendorId",
                table: "Listings",
                column: "VendorId");

            migrationBuilder.CreateIndex(
                name: "IX_SubCategories_CategoryId",
                table: "SubCategories",
                column: "CategoryId");

            migrationBuilder.AddForeignKey(
                name: "FK_Bookings_Listings_SpaceId",
                table: "Bookings",
                column: "SpaceId",
                principalTable: "Listings",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Reviews_Listings_SpaceId",
                table: "Reviews",
                column: "SpaceId",
                principalTable: "Listings",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_SpaceAmenities_Listings_SpaceId",
                table: "SpaceAmenities",
                column: "SpaceId",
                principalTable: "Listings",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_SpaceImages_Listings_SpaceId",
                table: "SpaceImages",
                column: "SpaceId",
                principalTable: "Listings",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Bookings_Listings_SpaceId",
                table: "Bookings");

            migrationBuilder.DropForeignKey(
                name: "FK_Reviews_Listings_SpaceId",
                table: "Reviews");

            migrationBuilder.DropForeignKey(
                name: "FK_SpaceAmenities_Listings_SpaceId",
                table: "SpaceAmenities");

            migrationBuilder.DropForeignKey(
                name: "FK_SpaceImages_Listings_SpaceId",
                table: "SpaceImages");

            migrationBuilder.DropTable(
                name: "Listings");

            migrationBuilder.DropTable(
                name: "SubCategories");

            migrationBuilder.DropTable(
                name: "Categories");

            migrationBuilder.CreateTable(
                name: "RentalSpaces",
                columns: table => new
                {
                    SpaceId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySQL:ValueGenerationStrategy", MySQLValueGenerationStrategy.IdentityColumn),
                    VendorId = table.Column<int>(type: "int", nullable: false),
                    Address = table.Column<string>(type: "varchar(300)", maxLength: 300, nullable: false),
                    AreaSqFt = table.Column<decimal>(type: "decimal(10,2)", nullable: false),
                    AvailableFrom = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    AvailableUntil = table.Column<DateTime>(type: "datetime(6)", nullable: true),
                    Category = table.Column<string>(type: "varchar(50)", nullable: false),
                    City = table.Column<string>(type: "varchar(100)", maxLength: 100, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime", nullable: false, defaultValueSql: "CURRENT_TIMESTAMP"),
                    DepositAmount = table.Column<decimal>(type: "decimal(10,2)", nullable: false),
                    Description = table.Column<string>(type: "longtext", nullable: false),
                    Furnishing = table.Column<string>(type: "varchar(50)", nullable: false),
                    Latitude = table.Column<double>(type: "double", nullable: true),
                    Longitude = table.Column<double>(type: "double", nullable: true),
                    MaxOccupants = table.Column<int>(type: "int", nullable: false),
                    ParkingAvailable = table.Column<bool>(type: "tinyint(1)", nullable: false),
                    PetFriendly = table.Column<bool>(type: "tinyint(1)", nullable: false),
                    Pincode = table.Column<string>(type: "varchar(10)", maxLength: 10, nullable: false),
                    RentAmount = table.Column<decimal>(type: "decimal(10,2)", nullable: false),
                    State = table.Column<string>(type: "varchar(100)", maxLength: 100, nullable: false),
                    Status = table.Column<string>(type: "varchar(20)", nullable: false, defaultValue: "Active"),
                    Title = table.Column<string>(type: "varchar(200)", maxLength: 200, nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime", nullable: false, defaultValueSql: "CURRENT_TIMESTAMP")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RentalSpaces", x => x.SpaceId);
                    table.ForeignKey(
                        name: "FK_RentalSpaces_Users_VendorId",
                        column: x => x.VendorId,
                        principalTable: "Users",
                        principalColumn: "UserId",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySQL:Charset", "utf8mb4");

            migrationBuilder.CreateIndex(
                name: "IX_RentalSpaces_VendorId",
                table: "RentalSpaces",
                column: "VendorId");

            migrationBuilder.AddForeignKey(
                name: "FK_Bookings_RentalSpaces_SpaceId",
                table: "Bookings",
                column: "SpaceId",
                principalTable: "RentalSpaces",
                principalColumn: "SpaceId",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Reviews_RentalSpaces_SpaceId",
                table: "Reviews",
                column: "SpaceId",
                principalTable: "RentalSpaces",
                principalColumn: "SpaceId",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_SpaceAmenities_RentalSpaces_SpaceId",
                table: "SpaceAmenities",
                column: "SpaceId",
                principalTable: "RentalSpaces",
                principalColumn: "SpaceId",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_SpaceImages_RentalSpaces_SpaceId",
                table: "SpaceImages",
                column: "SpaceId",
                principalTable: "RentalSpaces",
                principalColumn: "SpaceId",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
