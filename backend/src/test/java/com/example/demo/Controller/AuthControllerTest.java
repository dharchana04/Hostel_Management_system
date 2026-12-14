package com.example.demo.Controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Map;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.example.demo.Modal.User;
import com.example.demo.Repository.UserRepository;
import com.example.demo.Security.JwtUtil;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    @Mock
    private AuthenticationManager authManager;

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtUtil jwtUtil;

    @InjectMocks
    private AuthController authController;

    @Test
    void registerSavesSelectedAdminRole() {
        when(userRepository.existsByUsername("manager")).thenReturn(false);
        when(passwordEncoder.encode("secret")).thenReturn("encoded-secret");

        ResponseEntity<String> response = authController.register(Map.of(
                "username", "manager",
                "password", "secret",
                "role", "ADMIN"));

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertEquals("ADMIN", userCaptor.getValue().getRole());
    }

    @Test
    void registerRejectsUnsupportedRole() {
        ResponseEntity<String> response = authController.register(Map.of(
                "username", "manager",
                "password", "secret",
                "role", "GUEST"));

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
    }

    @Test
    void loginRejectsRoleThatDoesNotMatchAccount() {
        when(authManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(null);
        when(userRepository.findByUsername("resident"))
                .thenReturn(Optional.of(new User("resident", "encoded-secret", "RESIDENT")));

        ResponseEntity<Map<String, String>> response = authController.login(Map.of(
                "username", "resident",
                "password", "secret",
                "role", "ADMIN"));

        assertEquals(HttpStatus.FORBIDDEN, response.getStatusCode());
    }

    @Test
    void loginReturnsAccountRoleWhenSelectionMatches() {
        when(authManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(null);
        when(userRepository.findByUsername("manager"))
                .thenReturn(Optional.of(new User("manager", "encoded-secret", "ADMIN")));
        when(jwtUtil.generateToken("manager")).thenReturn("jwt");

        ResponseEntity<Map<String, String>> response = authController.login(Map.of(
                "username", "manager",
                "password", "secret",
                "role", "ADMIN"));

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("ADMIN", response.getBody().get("role"));
    }
}
