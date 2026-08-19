package com.duanweb.duanweb.controller;

import com.duanweb.duanweb.Service.AuthService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verifyNoInteractions;

@ExtendWith(MockitoExtension.class)
class RegisterControllerTest {

    @Mock
    private AuthService authService;

    private RegisterController registerController;

    @BeforeEach
    void setUp() {
        registerController = new RegisterController(authService);
    }

    @Test
    void rejectsPasswordWithFewerThanEightDigitsBeforeCheckingTheAccount() {
        String result = registerController.register(
                "Nguyen Van A", "a@example.com", "nguyenvana", "1234567", "1234567");

        assertTrue(result.startsWith("redirect:/Login/register.html?error="));
        verifyNoInteractions(authService);
    }

    @Test
    void rejectsPasswordContainingNonDigitsBeforeCheckingTheAccount() {
        String result = registerController.register(
                "Nguyen Van A", "a@example.com", "nguyenvana", "1234567a", "1234567a");

        assertTrue(result.startsWith("redirect:/Login/register.html?error="));
        verifyNoInteractions(authService);
    }
}
