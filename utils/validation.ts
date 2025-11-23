import { APP_CONFIG } from '../constants/config';
import { ValidationResult } from '../types';

/**
 * Validate email format
 */
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate phone number (10 digits)
 */
export const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^[0-9]{10}$/;
  return phoneRegex.test(phone);
};

/**
 * Validate password (minimum 6 characters)
 */
export const validatePassword = (password: string): boolean => {
  return password.length >= APP_CONFIG.validation.minPasswordLength;
};

/**
 * Validate age (must be 18+)
 */
export const validateAge = (dateOfBirth: string): boolean => {
  const dob = new Date(dateOfBirth);
  const today = new Date();
  
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  
  return age >= APP_CONFIG.validation.minAge;
};

/**
 * Validate login form
 */
export const validateLoginForm = (email: string, password: string): ValidationResult => {
  const errors: { [key: string]: string } = {};
  
  // Email validation
  if (!email || email.trim().length === 0) {
    errors.email = 'Email is required';
  } else if (!validateEmail(email)) {
    errors.email = 'Invalid email format';
  }
  
  // Password validation
  if (!password || password.length === 0) {
    errors.password = 'Password is required';
  } else if (!validatePassword(password)) {
    errors.password = `Password must be at least ${APP_CONFIG.validation.minPasswordLength} characters`;
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Validate registration form
 */
export const validateRegistrationForm = (data: {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  country: string;
  termsAccepted: boolean;
}): ValidationResult => {
  const errors: { [key: string]: string } = {};
  
  // Name validation
  if (!data.name || data.name.trim().length === 0) {
    errors.name = 'Name is required';
  } else if (data.name.length > APP_CONFIG.validation.maxNameLength) {
    errors.name = `Name must be less than ${APP_CONFIG.validation.maxNameLength} characters`;
  }
  
  // Email validation
  if (!data.email || data.email.trim().length === 0) {
    errors.email = 'Email is required';
  } else if (!validateEmail(data.email)) {
    errors.email = 'Invalid email format';
  }
  
  // Password validation
  if (!data.password || data.password.length === 0) {
    errors.password = 'Password is required';
  } else if (!validatePassword(data.password)) {
    errors.password = `Password must be at least ${APP_CONFIG.validation.minPasswordLength} characters`;
  }
  
  // Confirm password validation
  if (!data.confirmPassword || data.confirmPassword.length === 0) {
    errors.confirmPassword = 'Please confirm your password';
  } else if (data.password !== data.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match';
  }
  
  // Phone validation
  if (!data.phone || data.phone.trim().length === 0) {
    errors.phone = 'Phone number is required';
  } else if (!validatePhone(data.phone)) {
    errors.phone = 'Phone number must be 10 digits';
  }
  
  // Date of birth validation
  if (!data.dateOfBirth) {
    errors.dateOfBirth = 'Date of birth is required';
  } else if (!validateAge(data.dateOfBirth)) {
    errors.dateOfBirth = `You must be at least ${APP_CONFIG.validation.minAge} years old`;
  }
  
  // Gender validation
  if (!data.gender) {
    errors.gender = 'Gender is required';
  }
  
  // Address validation
  if (!data.address || data.address.trim().length === 0) {
    errors.address = 'Address is required';
  } else if (data.address.length > APP_CONFIG.validation.maxAddressLength) {
    errors.address = `Address must be less than ${APP_CONFIG.validation.maxAddressLength} characters`;
  }
  
  // Country validation
  if (!data.country) {
    errors.country = 'Country is required';
  }
  
  // Terms acceptance validation
  if (!data.termsAccepted) {
    errors.terms = 'You must accept the terms and conditions';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Validate profile update form
 */
export const validateProfileForm = (data: {
  name: string;
  phone: string;
  address: string;
  dateOfBirth: string;
}): ValidationResult => {
  const errors: { [key: string]: string } = {};
  
  // Name validation
  if (!data.name || data.name.trim().length === 0) {
    errors.name = 'Name is required';
  }
  
  // Phone validation
  if (!data.phone || data.phone.trim().length === 0) {
    errors.phone = 'Phone number is required';
  } else if (!validatePhone(data.phone)) {
    errors.phone = 'Phone number must be 10 digits';
  }
  
  // Address validation
  if (!data.address || data.address.trim().length === 0) {
    errors.address = 'Address is required';
  }
  
  // Date of birth validation
  if (!data.dateOfBirth) {
    errors.dateOfBirth = 'Date of birth is required';
  } else if (!validateAge(data.dateOfBirth)) {
    errors.dateOfBirth = `You must be at least ${APP_CONFIG.validation.minAge} years old`;
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};