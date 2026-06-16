package com.nglp.tarot_backend.controller;

import com.nglp.tarot_backend.entity.User;
import com.nglp.tarot_backend.service.UserService;
import com.nglp.tarot_backend.util.JwtUtil;
import lombok.Getter;
import lombok.Setter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserService userService;

    @Autowired
    private UserDetailsService userDetailsService;

    @Autowired
    private JwtUtil jwtUtil;

    /**
     * 用户注册
     */
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody RegisterRequest registerRequest) {
        // 检查用户名、密码和邮箱是否为空
        if (registerRequest.getUsername() == null || registerRequest.getUsername().trim().isEmpty()) {
            return ResponseEntity.badRequest().body(createResponse(400, "用户名不能为空", null));
        }
        if (registerRequest.getPassword() == null || registerRequest.getPassword().trim().isEmpty()) {
            return ResponseEntity.badRequest().body(createResponse(400, "密码不能为空", null));
        }
        if (registerRequest.getEmail() == null || registerRequest.getEmail().trim().isEmpty()) {
            return ResponseEntity.badRequest().body(createResponse(400, "邮箱不能为空", null));
        }

        // 检查用户名是否已存在
        User existingUser = userService.findByUsername(registerRequest.getUsername());
        if (existingUser != null) {
            return ResponseEntity.badRequest().body(createResponse(400, "用户名已存在", null));
        }

        // 创建新用户
        User newUser = userService.registerUser(
                registerRequest.getUsername(),
                registerRequest.getPassword(),
                registerRequest.getEmail()
        );

        // 准备返回数据
        Map<String, Object> userData = new HashMap<>();
        userData.put("id", newUser.getId());
        userData.put("username", newUser.getUsername());
        userData.put("email", newUser.getEmail());
        userData.put("userType", newUser.getUserType());
        userData.put("createdAt", newUser.getCreatedAt());

        return ResponseEntity.ok(createResponse(200, "注册成功", userData));
    }

    /**
     * 用户登录
     */
    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody LoginRequest loginRequest) {
        // 检查用户名和密码是否为空
        if (loginRequest.getUsername() == null || loginRequest.getUsername().trim().isEmpty()) {
            return ResponseEntity.badRequest().body(createResponse(400, "用户名不能为空", null));
        }
        
        if (loginRequest.getPassword() == null || loginRequest.getPassword().trim().isEmpty()) {
            return ResponseEntity.badRequest().body(createResponse(400, "密码不能为空", null));
        }
        
        try {
            // 认证用户
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            loginRequest.getUsername(),
                            loginRequest.getPassword()
                    )
            );
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(createResponse(401, "用户名或密码错误", null));
        }

        // 加载用户详情
        UserDetails userDetails = userDetailsService.loadUserByUsername(loginRequest.getUsername());

        // 生成JWT token
        String token = jwtUtil.generateToken(userDetails);

        // 获取用户信息
        User user = userService.findByUsername(loginRequest.getUsername());

        // 准备返回数据
        Map<String, Object> userInfo = new HashMap<>();
        userInfo.put("id", user.getId());
        userInfo.put("username", user.getUsername());
        userInfo.put("email", user.getEmail());
        userInfo.put("userType", user.getUserType());

        Map<String, Object> data = new HashMap<>();
        data.put("token", token);
        data.put("userInfo", userInfo);

        return ResponseEntity.ok(createResponse(200, "登录成功", data));
    }

    // 创建统一响应格式
    private Map<String, Object> createResponse(int code, String message, Object data) {
        Map<String, Object> response = new HashMap<>();
        response.put("code", code);
        response.put("message", message);
        response.put("data", data);
        return response;
    }

    // 注册请求数据类
    @Setter
    @Getter
    static class RegisterRequest {
        private String username;
        private String password;
        private String email;

    }

    // 登录请求数据类
    @Setter
    @Getter
    static class LoginRequest {
        private String username;
        private String password;

    }
}