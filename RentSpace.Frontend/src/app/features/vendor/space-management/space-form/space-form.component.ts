import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatStepperModule } from '@angular/material/stepper';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatRippleModule } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ListingService } from '../../../../core/services/listing.service';
import { CategoryService } from '../../../../core/services/category.service';
import { Category, SubCategory, FurnishingStatus } from '../../../../core/models';

@Component({
  selector: 'app-space-form',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatCheckboxModule,
    MatSnackBarModule,
    MatStepperModule,
    MatTooltipModule,
    MatRippleModule
  ],
  templateUrl: './space-form.component.html',
  styleUrls: ['./space-form.component.css']
})
export class SpaceFormComponent implements OnInit {
  listingForm!: FormGroup;
  isEdit = false;
  listingId?: number;
  loading = false;
  
  categories: Category[] = [];
  subcategories: SubCategory[] = [];
  selectedCategory: Category | null = null;
  selectedSubCategory: SubCategory | null = null;

  furnishingStatuses = Object.values(FurnishingStatus);

  selectedFile: File | null = null;
  imagePreview: string | null = null;

  @ViewChild('fileInput') fileInput!: ElementRef;

  constructor(
    private fb: FormBuilder,
    private listingService: ListingService,
    private categoryService: CategoryService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadCategories();
    
    this.listingId = this.route.snapshot.params['id'];
    if (this.listingId) {
      this.isEdit = true;
      this.loadListing();
    }
  }

  private initForm(): void {
    this.listingForm = this.fb.group({
      subCategoryId: [null, Validators.required],
      title: ['', Validators.required],
      description: ['', Validators.required],
      basePrice: [0, [Validators.required, Validators.min(1)]],
      depositAmount: [0],
      address: ['', Validators.required],
      city: ['', Validators.required],
      state: ['', Validators.required],
      pincode: ['', [Validators.required, Validators.pattern('^[0-9]{6}$')]],
      // Dynamic Attributes Group
      dynamicAttributes: this.fb.group({
        // Default properties (for Property category)
        area: [0],
        maxOccupants: [1],
        furnishing: [FurnishingStatus.Unfurnished],
        parkingAvailable: [false],
        petFriendly: [false],
        // Sports category extras
        capacity: [null],
        surfaceType: [''],
        // Vehicle category extras
        modelYear: [null],
        fuelType: [''],
        seats: [null]
      })
    });
  }

  loadCategories() {
    this.categoryService.getCategories().subscribe(res => {
      // Filter out Vehicles category as per requirement
      this.categories = res.filter(c => c.name.toLowerCase() !== 'vehicles');
    });
  }

  onCategoryChange(catId: number) {
    this.selectedCategory = this.categories.find(c => c.id === catId) || null;
    this.categoryService.getSubCategories(catId).subscribe(res => {
      this.subcategories = res;
      this.selectedSubCategory = null;
      this.listingForm.patchValue({ subCategoryId: null });
    });
  }

  getCategoryIcon(name: string): string {
    const n = name.toLowerCase();
    if (n.includes('property')) return 'home';
    if (n.includes('sport')) return 'sports_soccer';
    if (n.includes('vehicle')) return 'directions_car';
    return 'category';
  }

  getCategoryFeatures(name: string): string {
    const n = name.toLowerCase();
    if (n.includes('property')) return '🏠 House · 🏢 Apartment · 🏭 Warehouse · 🏪 Shop';
    if (n.includes('sport')) return '🏏 Cricket Turf · ⚽ Football Turf · 🏊 Swimming Pool · 🏸 Badminton';
    return '';
  }

  getSubCategoryIcon(name: string): string {
    const n = name.toLowerCase();
    if (n.includes('house')) return '🏠';
    if (n.includes('apartment')) return '🏢';
    if (n.includes('warehouse')) return '🏭';
    if (n.includes('shop')) return '🏪';
    if (n.includes('cricket')) return '🏏';
    if (n.includes('football')) return '⚽';
    if (n.includes('swimming')) return '🏊';
    if (n.includes('badminton')) return '🏸';
    return '';
  }

  onSubCategoryChange(subId: number) {
    this.selectedSubCategory = this.subcategories.find(s => s.id === subId) || null;
  }

  get f() { return this.listingForm.controls; }
  get d() { return (this.listingForm.get('dynamicAttributes') as FormGroup).controls; }

  getFormControl(name: string): FormControl {
    return this.listingForm.get(name) as FormControl;
  }

  get titlePlaceholder(): string {
    const catName = this.selectedCategory?.name?.toLowerCase() || '';
    if (catName.includes('sport')) return 'e.g. FIFA Standard Football Turf';
    return 'e.g. Spacious 2BHK in Downtown';
  }

  get descriptionPlaceholder(): string {
    const catName = this.selectedCategory?.name?.toLowerCase() || '';
    if (catName.includes('sport')) return 'Describe the turf size, lighting, amenities, and suitable sports...';
    return 'Tell potential renters what makes your space unique, local amenities, etc...';
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (!file) return;

    // Client-side validation: max 5MB
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      this.snackBar.open('Image must be under 5MB.', 'Close', { duration: 5000 });
      return;
    }

    // Client-side validation: allowed types
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      this.snackBar.open('Only JPG, PNG, GIF, and WebP images are allowed.', 'Close', { duration: 5000 });
      return;
    }

    this.selectedFile = file;
    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreview = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  removeImage(): void {
    this.selectedFile = null;
    this.imagePreview = null;
    if (this.fileInput) {
      this.fileInput.nativeElement.value = '';
    }
  }

  triggerFileInput(): void {
    if (this.fileInput) {
      this.fileInput.nativeElement.click();
    }
  }

  loadListing(): void {
    if (!this.listingId) return;

    this.listingService.getListingById(this.listingId).subscribe(listing => {
      this.listingForm.patchValue(listing);
      this.selectedSubCategory = { 
        id: listing.subCategoryId, 
        name: listing.subCategoryName, 
        categoryId: 0, // Placeholder
        pricingUnit: listing.pricingUnit 
      };
      if (listing.images && listing.images.length > 0) {
        const primary = listing.images.find(i => i.isPrimary) || listing.images[0];
        this.imagePreview = primary.imageUrl;
      }
    });
  }

  onSubmit(): void {
    if (this.listingForm.invalid) {
      this.snackBar.open('Please fill all required fields correctly.', 'Close', { duration: 5000 });
      return;
    }

    this.loading = true;
    const formData = this.listingForm.getRawValue();
    
    // Clean up dynamic attributes based on category before sending
    this.pruneDynamicAttributes(formData);

    const request$ = this.isEdit
      ? this.listingService.updateListing(this.listingId!, formData)
      : this.listingService.createListing(formData);

    request$.subscribe({
      next: (listing: any) => {
        if (this.selectedFile) {
          const targetId = this.isEdit ? this.listingId! : listing.id;
          this.uploadListingImage(targetId);
        } else {
          this.handleSuccess();
        }
      },
      error: (err) => this.handleError(err)
    });
  }

  private pruneDynamicAttributes(formData: any) {
    const catName = this.selectedCategory?.name?.toLowerCase() || '';
    const attrs = formData.dynamicAttributes;
    
    if (catName.includes('property')) {
      delete attrs.capacity; delete attrs.surfaceType;
    } else if (catName.includes('sport')) {
      delete attrs.area; delete attrs.furnishing; delete attrs.parkingAvailable; delete attrs.petFriendly;
    }
  }

  private uploadListingImage(listingId: number): void {
    if (!this.selectedFile) return;

    this.listingService.uploadImage(listingId, this.selectedFile, true).subscribe({
      next: () => this.handleSuccess(true),
      error: (err) => {
        this.snackBar.open('Listing saved, but image upload failed.', 'Close', { duration: 5000 });
        this.router.navigate(['/vendor/dashboard']);
      }
    });
  }

  private handleSuccess(withImage: boolean = false): void {
    const action = this.isEdit ? 'updated' : 'created';
    const message = withImage 
        ? `Space ${action} with image successfully!` 
        : `Space ${action} successfully!`;
        
    this.snackBar.open(message, 'Close', { duration: 3000 });
    this.router.navigate(['/vendor/dashboard']);
  }

  private handleError(err: any): void {
    let errorMessage = 'An unexpected error occurred. Please try again.';
    
    if (err.error) {
      if (typeof err.error === 'string') {
        errorMessage = err.error;
      } else if (err.error.errors) {
        errorMessage = `Validation Failed: ${Object.values(err.error.errors).flat().join(' ')}`;
      } else if (err.error.message) {
        errorMessage = err.error.message;
      }
    }
    
    this.snackBar.open(errorMessage, 'Close', { duration: 5000 });
    this.loading = false;
  }
}
