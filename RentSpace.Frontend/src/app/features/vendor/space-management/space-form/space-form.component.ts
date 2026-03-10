import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { SpaceService } from '../../../../core/services/space.service';
import { SpaceCategory, FurnishingStatus } from '../../../../core/models';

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
    MatSnackBarModule
  ],
  template: `
    <div class="form-container container section-padding">
      <mat-card class="premium-card animate-fade-in">
        <mat-card-header>
           <mat-card-title>{{ isEdit ? 'Edit Property' : 'List New Property' }}</mat-card-title>
        </mat-card-header>
        
        <mat-card-content>
          <form [formGroup]="spaceForm" (ngSubmit)="onSubmit()" class="space-form">
            <div class="row">
              <mat-form-field appearance="outline" class="flex-2">
                <mat-label>Title / Name of Property</mat-label>
                <input matInput formControlName="title" placeholder="Luxurious 2BHK Apartment">
                <mat-icon matSuffix>title</mat-icon>
                <mat-error *ngIf="f['title'].errors?.['required']">Title is required</mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="flex-1">
                <mat-label>Category</mat-label>
                <mat-select formControlName="category">
                  <mat-option *ngFor="let cat of categories" [value]="cat">{{ cat }}</mat-option>
                </mat-select>
                <mat-icon matSuffix>category</mat-icon>
              </mat-form-field>
            </div>

            <mat-form-field appearance="outline">
              <mat-label>Description</mat-label>
              <textarea matInput formControlName="description" rows="4" placeholder="Describe your property..."></textarea>
              <mat-icon matSuffix>description</mat-icon>
              <mat-error *ngIf="f['description'].errors?.['required']">Description is required</mat-error>
            </mat-form-field>

            <div class="image-upload-section">
              <h3><mat-icon>image</mat-icon> Property Image</h3>
              <div class="upload-controls">
                <input type="file" #fileInput (change)="onFileSelected($event)" accept="image/png, image/jpeg, image/jpg" style="display: none">
                <button mat-stroked-button type="button" (click)="fileInput.click()" class="upload-btn">
                  <mat-icon>cloud_upload</mat-icon>
                  Select Property Image
                </button>
                <span class="file-name" *ngIf="selectedFile">{{ selectedFile.name }}</span>
              </div>
              
              <div class="image-preview" *ngIf="imagePreview">
                <img [src]="imagePreview" alt="Property Preview">
                <button mat-icon-button color="warn" class="remove-img" (click)="removeImage()">
                  <mat-icon>cancel</mat-icon>
                </button>
              </div>
            </div>


            <div class="row">
              <mat-form-field appearance="outline">
                <mat-label>Rent Per Month (₹)</mat-label>
                <input matInput type="number" formControlName="rentAmount">
                <mat-icon matSuffix>payments</mat-icon>
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Security Deposit (₹)</mat-label>
                <input matInput type="number" formControlName="depositAmount">
                <mat-icon matSuffix>account_balance_wallet</mat-icon>
              </mat-form-field>
            </div>

            <div class="row">
              <mat-form-field appearance="outline">
                <mat-label>Area (Sq. Ft.)</mat-label>
                <input matInput type="number" formControlName="areaSqFt">
                <mat-icon matSuffix>square_foot</mat-icon>
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Max Occupants</mat-label>
                <input matInput type="number" formControlName="maxOccupants">
                <mat-icon matSuffix>groups</mat-icon>
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Furnishing</mat-label>
                <mat-select formControlName="furnishing">
                  <mat-option *ngFor="let s of furnishingStatuses" [value]="s">{{ s }}</mat-option>
                </mat-select>
                <mat-icon matSuffix>chair</mat-icon>
              </mat-form-field>
            </div>

            <h3>Location Details</h3>
            <mat-form-field appearance="outline">
              <mat-label>Full Address</mat-label>
              <input matInput formControlName="address">
              <mat-icon matSuffix>place</mat-icon>
            </mat-form-field>
            <div class="row">
              <mat-form-field appearance="outline">
                <mat-label>City</mat-label>
                <input matInput formControlName="city">
                <mat-icon matSuffix>location_city</mat-icon>
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>State</mat-label>
                <input matInput formControlName="state">
                <mat-icon matSuffix>map</mat-icon>
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Pincode</mat-label>
                <input matInput formControlName="pincode" maxlength="6" oninput="this.value=this.value.replace(/[^0-9]/g,'')">
                <mat-icon matSuffix>pin_drop</mat-icon>
                <mat-error *ngIf="f['pincode'].errors?.['required']">Pincode is required</mat-error>
                <mat-error *ngIf="f['pincode'].errors?.['pattern']">Pincode must be exactly 6 digits</mat-error>
              </mat-form-field>
            </div>

            <h3>Features & Rules</h3>
            <div class="features-section">
              <div class="feature-toggle">
                <label class="switch">
                  <input type="checkbox" formControlName="parkingAvailable">
                  <span class="slider"></span>
                </label>
                <span>Parking Available</span>
              </div>

              <div class="feature-toggle">
                <label class="switch">
                  <input type="checkbox" formControlName="petFriendly">
                  <span class="slider"></span>
                </label>
                <span>Pet Friendly</span>
              </div>
            </div>


            <div class="actions">
              <button mat-button type="button" routerLink="/vendor/dashboard">Cancel</button>
              <button mat-flat-button color="primary" class="submit-btn" [disabled]="loading || spaceForm.invalid">
                <mat-icon style="margin-right: 8px;">{{ isEdit ? 'save' : 'publish' }}</mat-icon>
                {{ isEdit ? 'Update Listing' : 'Publish Listing' }}
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .image-upload-section {
      margin: 10px 0 20px;
      padding: 20px;
      border: 2px dashed #e0e0e0;
      border-radius: 12px;
      background: #fcfcfc;
      transition: all 0.3s ease;
    }
    .image-upload-section:hover { border-color: #1e4d33; background: #f8fbf9; }
    .upload-controls { display: flex; align-items: center; gap: 15px; margin-bottom: 15px; }
    .upload-btn { border-radius: 8px; height: 45px; color: #1e4d33; border-color: #1e4d33; }
    .file-name { font-size: 0.9rem; color: #666; font-weight: 500; }
    .image-preview { 
      position: relative; 
      width: 100%; 
      max-width: 400px; 
      border-radius: 8px; 
      overflow: hidden; 
      box-shadow: 0 4px 12px rgba(0,0,0,0.1); 
    }
    .image-preview img { width: 100%; height: auto; display: block; }
    .remove-img { position: absolute; top: 5px; right: 5px; background: rgba(255,255,255,0.8); }
    
    .space-form { 
      display: flex; 
      flex-direction: column; 
      gap: 5px; 
      padding: 10px 0; 

      ::ng-deep {
         /* Force light background on all form fields */
         .mat-mdc-text-field-wrapper, 
         .mat-mdc-form-field-wrapper,
         .mat-mdc-form-field-flex,
         .mat-mdc-form-field-infix {
           background-color: #ffffff !important;
         }

         /* Ensure labels and text are high contrast */
         .mat-mdc-form-field-label-wrapper label,
         .mat-mdc-input-element,
         .mat-mdc-select-value,
         mat-icon {
           color: #2d3436 !important;
         }

         /* Outline color */
         .mdc-notched-outline__leading,
         .mdc-notched-outline__notch,
         .mdc-notched-outline__trailing {
           border-color: rgba(0, 0, 0, 0.12) !important;
         }

         /* Fix for textarea padding */
         textarea.mat-mdc-input-element {
           padding-top: 10px !important;
         }
      }
    }
    .row { display: flex; gap: 15px; }
    .flex-1 { flex: 1; }
    .flex-2 { flex: 2; }
    h3 { 
      margin: 30px 0 15px; 
      color: #1e4d33; 
      font-weight: 800; 
      font-size: 1.2rem;
      border-bottom: 2px solid #f1f3f5; 
      padding-bottom: 8px; 
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .features-section { 
      display: flex; 
      gap: 40px; 
      margin: 20px 0 30px; 
      padding: 10px 0;
    }
    .feature-toggle {
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 1rem;
      color: #333;
      font-weight: 500;
    }
    .switch {
      position: relative;
      display: inline-block;
      width: 44px;
      height: 24px;
    }
    .switch input {
      opacity: 0;
      width: 0;
      height: 0;
    }
    .slider {
      position: absolute;
      cursor: pointer;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: #ccc;
      border-radius: 24px;
      transition: 0.3s;
    }
    .slider:before {
      position: absolute;
      content: "";
      height: 18px;
      width: 18px;
      left: 3px;
      bottom: 3px;
      background: white;
      border-radius: 50%;
      transition: 0.3s;
      box-shadow: 0 2px 4px rgba(0,0,0,0.2);
    }
    input:checked + .slider {
      background: #2e7d32;
    }
    input:checked + .slider:before {
      transform: translateX(20px);
    }
    .actions { display: flex; justify-content: flex-end; gap: 15px; margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; }
    .submit-btn { padding: 0 40px; height: 54px; border-radius: 8px; font-weight: 700; font-size: 1.1rem; }
    @media (max-width: 768px) { .row { flex-direction: column; gap: 0; } }
  `]
})
export class SpaceFormComponent implements OnInit {
  spaceForm: FormGroup;
  isEdit = false;
  spaceId?: number;
  loading = false;
  categories = Object.values(SpaceCategory);
  furnishingStatuses = Object.values(FurnishingStatus);

  selectedFile: File | null = null;
  imagePreview: string | null = null;

  constructor(
    private fb: FormBuilder,
    private spaceService: SpaceService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {
    this.spaceForm = this.fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      category: [SpaceCategory.Apartment, Validators.required],
      rentAmount: [0, [Validators.required, Validators.min(1)]],
      depositAmount: [0, Validators.required],
      address: ['', Validators.required],
      city: ['', Validators.required],
      state: ['', Validators.required],
      pincode: ['', [Validators.required, Validators.pattern('^[0-9]{6}$')]],
      areaSqFt: [0, Validators.required],
      maxOccupants: [1, Validators.required],
      furnishing: [FurnishingStatus.Unfurnished, Validators.required],
      parkingAvailable: [false],
      petFriendly: [false],
      availableFrom: [new Date().toISOString()],
      amenities: [[]]
    });
  }

  ngOnInit() {
    this.spaceId = this.route.snapshot.params['id'];
    if (this.spaceId) {
      this.isEdit = true;
      this.loadSpace();
    }
  }

  get f() { return this.spaceForm.controls; }

  loadSpace() {
    this.spaceService.getSpaceById(this.spaceId!).subscribe(space => {
      this.spaceForm.patchValue(space);
      if (space.images && space.images.length > 0) {
        const primary = space.images.find(i => i.isPrimary) || space.images[0];
        this.imagePreview = primary.imageUrl;
      }
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
        this.snackBar.open('Only JPG and PNG images are allowed', 'Close', { duration: 3000 });
        return;
      }
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage() {
    this.selectedFile = null;
    this.imagePreview = null;
  }

  onSubmit() {
    if (this.spaceForm.invalid) {
      console.error('Frontend Form Validation Failed:', this.spaceForm.errors);
      Object.keys(this.spaceForm.controls).forEach(key => {
        const control = this.spaceForm.get(key);
        if (control?.invalid) {
          console.error(`Field ${key} is invalid. Errors:`, control.errors);
        }
      });
      this.snackBar.open('Please fill all required fields correctly. Check console for details.', 'Close', { duration: 5000 });
      return;
    }

    this.loading = true;
    const payload = this.spaceForm.value;
    console.log('Sending Payload:', payload);

    const obs$ = this.isEdit
      ? this.spaceService.updateSpace(this.spaceId!, payload)
      : this.spaceService.createSpace(payload);

    obs$.subscribe({
      next: (space: any) => {
        if (this.selectedFile) {
          const id = this.isEdit ? this.spaceId! : space.spaceId;
          this.spaceService.uploadImage(id, this.selectedFile, true).subscribe({
            next: () => {
              this.snackBar.open(`Space ${this.isEdit ? 'updated' : 'created'} with image successfully!`, 'Close', { duration: 3000 });
              this.router.navigate(['/vendor/dashboard']);
            },
            error: (err) => {
              console.error('Image Upload Error:', err);
              this.snackBar.open('Space created/updated, but image upload failed.', 'Close', { duration: 5000 });
              this.router.navigate(['/vendor/dashboard']);
            }
          });
        } else {
          this.snackBar.open(`Space ${this.isEdit ? 'updated' : 'created'} successfully!`, 'Close', { duration: 3000 });
          this.router.navigate(['/vendor/dashboard']);
        }
      },
      error: (err) => {
        console.error('API Error Response:', err);

        // Try to extract the specific validation messages from the .NET Core Response
        let errorMessage = 'Action failed';
        if (err.error) {
          if (typeof err.error === 'string') {
            errorMessage = err.error;
          } else if (err.error.errors) {
            // Extract [ApiController] model validation errors
            const errorDetails = Object.values(err.error.errors).flat(Infinity).join(' ');
            errorMessage = `API Validation Failed: ${errorDetails}`;
          } else if (err.error.title) {
            errorMessage = err.error.title;
          } else if (err.error.message) {
            errorMessage = err.error.message;
          }
        } else if (err.message) {
          errorMessage = err.message;
        }

        this.snackBar.open(errorMessage, 'Close', { duration: 8000 });
        this.loading = false;
      }
    });
  }
}
