import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  standalone: false,
  template: `
    <div class="auth-page">
      <div class="auth-container">
        <div class="auth-card">
          <div class="auth-header">
            <span class="material-icons-round auth-logo">description</span>
            <h1>Create Account</h1>
            <p>Join DocFusion Enterprise</p>
          </div>

          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="auth-form">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Username</mat-label>
              <input matInput formControlName="username" placeholder="Choose a username">
              <mat-icon matPrefix>person</mat-icon>
              <mat-error *ngIf="registerForm.get('username')?.hasError('required')">Username is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email</mat-label>
              <input matInput type="email" formControlName="email" placeholder="Enter your email">
              <mat-icon matPrefix>email</mat-icon>
              <mat-error *ngIf="registerForm.get('email')?.hasError('required')">Email is required</mat-error>
              <mat-error *ngIf="registerForm.get('email')?.hasError('email')">Invalid email</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Display Name</mat-label>
              <input matInput formControlName="displayName" placeholder="Your display name">
              <mat-icon matPrefix>badge</mat-icon>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Password</mat-label>
              <input matInput type="password" formControlName="password" placeholder="Create a strong password">
              <mat-icon matPrefix>lock</mat-icon>
              <mat-error>Password must be at least 8 characters</mat-error>
            </mat-form-field>

            <div class="auth-actions">
              <button mat-raised-button color="primary" type="submit" class="full-width" [disabled]="registerForm.invalid || loading">
                {{ loading ? 'Creating Account...' : 'Create Account' }}
              </button>
            </div>

            <div class="auth-footer">
              <span>Already have an account?</span>
              <a routerLink="/auth/login" class="auth-link">Sign In</a>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page { height: 100vh; display: flex; align-items: center; justify-content: center; background: var(--surface-ground); }
    .auth-container { width: 100%; max-width: 420px; padding: 24px; }
    .auth-card { background: var(--surface-card); border-radius: var(--border-radius-lg); padding: 40px; box-shadow: var(--shadow-lg); }
    .auth-header { text-align: center; margin-bottom: 32px; }
    .auth-logo { font-size: 48px; width: 48px; height: 48px; color: var(--primary-color); margin-bottom: 16px; }
    .auth-header h1 { font-size: 24px; font-weight: 700; margin: 0 0 8px; color: var(--text-color); }
    .auth-header p { margin: 0; color: var(--text-color-secondary); font-size: 14px; }
    .auth-form { display: flex; flex-direction: column; gap: 16px; }
    .full-width { width: 100%; }
    .auth-actions { margin-top: 8px; }
    .auth-actions button { height: 44px; font-size: 15px; }
    .auth-footer { text-align: center; margin-top: 24px; font-size: 13px; color: var(--text-color-secondary); }
    .auth-link { color: var(--primary-color); text-decoration: none; font-weight: 600; margin-left: 4px; }
    .auth-link:hover { text-decoration: underline; }
  `]
})
export class RegisterComponent {
  registerForm: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private notification: NotificationService
  ) {
    this.registerForm = this.fb.group({
      username: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      displayName: ['']
    });
  }

  onSubmit(): void {
    if (this.registerForm.invalid) return;
    this.loading = true;
    this.authService.register(this.registerForm.value).subscribe({
      next: () => {
        this.notification.showSuccess('Account Created', 'Welcome to DocFusion Enterprise!');
        this.router.navigate(['/dashboard']);
      },
      error: () => {
        this.notification.showError('Registration Failed', 'Please try again');
        this.loading = false;
      }
    });
  }
}
