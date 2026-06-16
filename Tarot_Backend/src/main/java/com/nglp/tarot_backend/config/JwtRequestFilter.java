package com.nglp.tarot_backend.config;

import com.nglp.tarot_backend.entity.User;
import com.nglp.tarot_backend.util.JwtUtil;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;

@Component
public class JwtRequestFilter extends OncePerRequestFilter {

    private static final Logger logger = LoggerFactory.getLogger(JwtRequestFilter.class);

    @Autowired
    private CustomUserDetailsService customUserDetailsService;

    @Autowired
    private JwtUtil jwtUtil;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {

        final String requestTokenHeader = request.getHeader("Authorization");
        logger.info("收到请求: {} {}, Authorization Header: {}", request.getMethod(), request.getRequestURI(),
                requestTokenHeader != null ? "存在" : "缺失");

        String username = null;
        String jwtToken = null;

        // JWT Token的格式是"Bearer token"
        if (requestTokenHeader != null && requestTokenHeader.startsWith("Bearer ")) {
            jwtToken = requestTokenHeader.substring(7);
            try {
                username = jwtUtil.extractUsername(jwtToken);
                logger.info("Token解析成功，用户名: {}", username);
            } catch (Exception e) {
                logger.error("Token解析失败: {}", e.getMessage());
            }
        } else if (requestTokenHeader != null) {
            logger.warn("Authorization Header 格式错误，应以 'Bearer ' 开头");
        }

        // 验证token
        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            try {
                UserDetails userDetails = this.customUserDetailsService.loadUserByUsername(username);
                logger.info("成功加载用户详情: {}", userDetails.getUsername());

                // 如果token有效
                if (jwtToken != null && jwtUtil.validateToken(jwtToken, userDetails)) {
                    UsernamePasswordAuthenticationToken usernamePasswordAuthenticationToken = new UsernamePasswordAuthenticationToken(
                            userDetails, null, userDetails.getAuthorities());
                    usernamePasswordAuthenticationToken
                            .setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(usernamePasswordAuthenticationToken);
                    logger.info("JWT验证成功，设置认证信息");

                    // 将用户ID添加到请求属性中，供控制器使用
                    User user = this.customUserDetailsService.getUserByUsername(username);
                    if (user != null) {
                        request.setAttribute("userId", user.getId());
                        logger.info("成功设置用户ID到请求属性: {}", user.getId());
                    } else {
                        logger.warn("无法找到用户信息，用户名: {}", username);
                    }
                } else {
                    logger.warn("JWT验证失败，token无效或已过期");
                }
            } catch (Exception e) {
                logger.error("JWT验证过程中发生错误: ", e);
            }
        } else if (username == null) {
            // 对于不需要认证的接口（如登录、注册），没有提取到用户名是正常的，不记录警告日志
            String path = request.getRequestURI();
            if (!path.startsWith("/api/auth/")) {
                logger.warn("未从请求中提取到用户名，请求路径: {}", path);
            }
        } else {
            logger.info("Security上下文中已存在认证信息");
        }
        chain.doFilter(request, response);
    }
}