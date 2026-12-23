import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Box, TextField } from '@mui/material';
import { styled, keyframes } from '@mui/material/styles';
import { motion } from 'framer-motion';

// ==========================================
// ANIMATIONS
// ==========================================
const shakeAnimation = keyframes`
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-6px); }
  20%, 40%, 60%, 80% { transform: translateX(6px); }
`;

const neonGreenGlow = keyframes`
  0%, 100% { box-shadow: 0 0 8px rgba(76, 175, 80, 0.4), 0 0 20px rgba(76, 175, 80, 0.2); }
  50% { box-shadow: 0 0 15px rgba(76, 175, 80, 0.6), 0 0 30px rgba(76, 175, 80, 0.3); }
`;

const neonRedGlow = keyframes`
  0%, 100% { box-shadow: 0 0 8px rgba(244, 67, 54, 0.4), 0 0 20px rgba(244, 67, 54, 0.2); }
  50% { box-shadow: 0 0 15px rgba(244, 67, 54, 0.6), 0 0 30px rgba(244, 67, 54, 0.3); }
`;

// ==========================================
// STYLED OTP INPUT
// ==========================================
const StyledOtpInput = styled(TextField, {
  shouldForwardProp: (prop) =>
    prop !== 'isSuccess' && prop !== 'isError' && prop !== 'isShaking',
})(({ theme, isSuccess, isError, isShaking }) => ({
  width: 52,
  [theme.breakpoints.down('sm')]: {
    width: 40,
  },
  '& .MuiOutlinedInput-root': {
    borderRadius: 12,
    transition: 'all 0.3s ease',
    animation: isShaking ? `${shakeAnimation} 0.5s ease-in-out` : 'none',
    '& fieldset': {
      borderColor: isSuccess
        ? '#4CAF50'
        : isError
        ? '#F44336'
        : theme.palette.mode === 'dark'
        ? 'rgba(255,255,255,0.15)'
        : 'rgba(0,0,0,0.12)',
      borderWidth: isSuccess || isError ? 2 : 2,
      transition: 'all 0.3s ease',
    },
    '&:hover fieldset': {
      borderColor: isSuccess ? '#4CAF50' : isError ? '#F44336' : '#C84B2B',
    },
    '&.Mui-focused fieldset': {
      borderColor: isSuccess ? '#4CAF50' : isError ? '#F44336' : '#C84B2B',
      borderWidth: 2,
      boxShadow: isSuccess
        ? '0 0 0 4px rgba(76, 175, 80, 0.1)'
        : isError
        ? '0 0 0 4px rgba(244, 67, 54, 0.1)'
        : '0 0 0 4px rgba(216, 27, 96, 0.08)',
      animation: isSuccess
        ? `${neonGreenGlow} 1.5s ease-in-out infinite`
        : isError
        ? `${neonRedGlow} 1.5s ease-in-out infinite`
        : 'none',
    },
  },
  '& .MuiOutlinedInput-input': {
    textAlign: 'center',
    fontSize: '1.4rem',
    fontWeight: 700,
    padding: '14px 0',
    [theme.breakpoints.down('sm')]: {
      fontSize: '1.15rem',
      padding: '10px 0',
    },
    color: isSuccess
      ? '#4CAF50'
      : isError
      ? '#F44336'
      : theme.palette.text.primary,
    fontFamily: '"Inter", monospace',
    letterSpacing: '2px',
    caretColor: isSuccess ? '#4CAF50' : isError ? '#F44336' : '#C84B2B',
    transition: 'color 0.3s ease',
  },
  '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': {
    WebkitAppearance: 'none',
    margin: 0,
  },
  '& input[type=number]': {
    MozAppearance: 'textfield',
  },
}));

// ==========================================
// OTP INPUT COMPONENT
// ==========================================
const OtpInput = ({
  value = '',
  onChange,
  onComplete,
  disabled = false,
  error = false,
  success = false,
  numInputs = 6,
}) => {
  const [otpValues, setOtpValues] = useState(Array(numInputs).fill(''));
  const [isShaking, setIsShaking] = useState(false);
  const [isSuccessState, setIsSuccessState] = useState(false);
  const [isErrorState, setIsErrorState] = useState(false);
  const inputRefs = useRef([]);
  const containerRef = useRef(null);

  // Initialize refs
  useEffect(() => {
    inputRefs.current = inputRefs.current.slice(0, numInputs);
  }, [numInputs]);

  // Sync external value
  useEffect(() => {
    if (value && typeof value === 'string') {
      const chars = value.slice(0, numInputs).split('');
      const newValues = [...otpValues];
      for (let i = 0; i < numInputs; i++) {
        newValues[i] = chars[i] || '';
      }
      setOtpValues(newValues);
    }
  }, [value, numInputs]);

  // Sync error/success states
  useEffect(() => {
    if (error) {
      setIsErrorState(true);
      setIsSuccessState(false);
      setIsShaking(true);
      const timer = setTimeout(() => {
        setIsShaking(false);
      }, 500);
      return () => clearTimeout(timer);
    } else if (success) {
      setIsSuccessState(true);
      setIsErrorState(false);
      setIsShaking(false);
    } else {
      setIsSuccessState(false);
      setIsErrorState(false);
      setIsShaking(false);
    }
  }, [error, success]);

  // Notify parent of value changes
  useEffect(() => {
    const otpString = otpValues.join('');
    if (onChange) {
      onChange(otpString);
    }
    if (otpString.length === numInputs && onComplete) {
      onComplete(otpString);
    }
  }, [otpValues, onChange, onComplete, numInputs]);

  // Auto-focus first input
  useEffect(() => {
    if (!disabled && inputRefs.current[0]) {
      const timer = setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [disabled]);

  // Handle single character input
  const handleChange = useCallback(
    (index, event) => {
      const rawValue = event.target.value;

      // Handle paste of multiple characters
      if (rawValue.length > 1) {
        handlePasteInternal(rawValue);
        return;
      }

      const char = rawValue.replace(/[^0-9]/g, '').slice(-1);
      if (!char) return;

      const newOtpValues = [...otpValues];
      newOtpValues[index] = char;
      setOtpValues(newOtpValues);

      // Reset states on new input
      setIsSuccessState(false);
      setIsErrorState(false);

      // Auto-focus next input
      if (index < numInputs - 1 && char) {
        inputRefs.current[index + 1]?.focus();
      }
    },
    [otpValues, numInputs]
  );

  // Handle paste internally
  const handlePasteInternal = useCallback(
    (pastedText) => {
      const sanitized = pastedText.replace(/[^0-9]/g, '').slice(0, numInputs);
      if (!sanitized) return;

      const chars = sanitized.split('');
      const newOtpValues = Array(numInputs).fill('');

      for (let i = 0; i < numInputs; i++) {
        newOtpValues[i] = chars[i] || '';
      }

      setOtpValues(newOtpValues);
      setIsSuccessState(false);
      setIsErrorState(false);

      // Focus last filled or next empty
      const lastFilledIndex = Math.min(sanitized.length, numInputs - 1);
      inputRefs.current[lastFilledIndex]?.focus();

      // If all digits pasted, auto-submit after short delay
      if (sanitized.length === numInputs) {
        setTimeout(() => {
          if (onComplete) {
            onComplete(sanitized);
          }
        }, 300);
      }
    },
    [numInputs, onComplete]
  );

  // Handle clipboard paste event
  const handlePaste = useCallback(
    (event) => {
      event.preventDefault();
      const pastedText = event.clipboardData?.getData('text/plain') || '';
      handlePasteInternal(pastedText);
    },
    [handlePasteInternal]
  );

  // Handle key down events
  const handleKeyDown = useCallback(
    (index, event) => {
      const { key } = event;

      // Handle backspace
      if (key === 'Backspace') {
        event.preventDefault();
        const newOtpValues = [...otpValues];

        if (otpValues[index]) {
          newOtpValues[index] = '';
          setOtpValues(newOtpValues);
        } else if (index > 0) {
          newOtpValues[index - 1] = '';
          setOtpValues(newOtpValues);
          inputRefs.current[index - 1]?.focus();
        }

        setIsSuccessState(false);
        setIsErrorState(false);
        return;
      }

      // Handle left arrow
      if (key === 'ArrowLeft' && index > 0) {
        event.preventDefault();
        inputRefs.current[index - 1]?.focus();
        return;
      }

      // Handle right arrow
      if (key === 'ArrowRight' && index < numInputs - 1) {
        event.preventDefault();
        inputRefs.current[index + 1]?.focus();
        return;
      }

      // Handle Home key
      if (key === 'Home') {
        event.preventDefault();
        inputRefs.current[0]?.focus();
        return;
      }

      // Handle End key
      if (key === 'End') {
        event.preventDefault();
        inputRefs.current[numInputs - 1]?.focus();
        return;
      }

      // Handle Ctrl+V / Cmd+V
      if ((event.ctrlKey || event.metaKey) && key === 'v') {
        return; // Let the paste handler deal with it
      }

      // Allow only numeric keys and control keys
      if (
        !/^[0-9]$/.test(key) &&
        !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End'].includes(key)
      ) {
        event.preventDefault();
        return;
      }
    },
    [otpValues, numInputs]
  );

  // Select all text on focus
  const handleFocus = useCallback((event) => {
    event.target.select();
  }, []);

  return (
    <motion.div
      ref={containerRef}
      animate={isShaking ? { x: [0, -8, 8, -8, 8, -4, 4, 0] } : {}}
      transition={{ duration: 0.5, ease: 'easeInOut' }}
    >
      <Box
        onPaste={handlePaste}
        sx={{
          display: 'flex',
          gap: { xs: 0.75, sm: 1.5 },
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {otpValues.map((digit, index) => (
          <StyledOtpInput
            key={index}
            id={`otp-input-${index}`}
            inputRef={(el) => (inputRefs.current[index] = el)}
            value={digit}
            onChange={(e) => handleChange(index, e)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onFocus={handleFocus}
            disabled={disabled}
            isSuccess={isSuccessState}
            isError={isErrorState}
            isShaking={isShaking}
            inputProps={{
              inputMode: 'numeric',
              pattern: '[0-9]*',
              maxLength: 1,
              autoComplete: 'one-time-code',
              'aria-label': `Digit ${index + 1}`,
            }}
            autoComplete="off"
          />
        ))}
      </Box>
    </motion.div>
  );
};

export default OtpInput;