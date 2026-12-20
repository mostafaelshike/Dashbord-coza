import { Component, OnInit, signal } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth';
import { NotificationService } from '../../../../core/services/notifaction';

const emailOrPhoneValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const identifier = String(control.value ?? '').trim();
  if (!identifier) return null;

  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier);
  const phoneDigits = identifier.replace(/\D/g, '');
  const isPhone = /^[+\d\s()-]+$/.test(identifier) && phoneDigits.length >= 8 && phoneDigits.length <= 20;

  return isEmail || isPhone ? null : { invalidIdentifier: true };
};

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  loginForm!: FormGroup;
  showPassword = false;
  loading = signal(false);
  errorMessage = signal('');

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private notifications: NotificationService
  ) {}

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      phone: ['', [Validators.required, emailOrPhoneValidator]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });

    if (this.auth.isLoggedIn()) {
      this.router.navigateByUrl('/dashboard');
    }
  }

  get phoneControl(): AbstractControl | null {
    return this.loginForm.get('phone');
  }

  get passwordControl(): AbstractControl | null {
    return this.loginForm.get('password');
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    this.errorMessage.set('');
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const { phone, password } = this.loginForm.value;
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/dashboard';

    this.auth.login(String(phone).trim(), password).subscribe({
      next: (res) => {
        this.loading.set(false);
        const name = res?.user?.name ? `مرحباً ${res.user.name}` : 'تم تسجيل الدخول بنجاح';
        this.notifications.success(name, 'أهلاً بعودتك');
        this.router.navigateByUrl(returnUrl);
      },
      error: (error) => {
        this.loading.set(false);
        this.errorMessage.set(
          error.error?.message || 'البيانات غير صحيحة، تحقق من البريد/الهاتف أو كلمة المرور'
        );
      },
    });
  }
}
