package com.example.demo.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfigurationSource;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    @Autowired
    private JwtFilter jwtFilter;

    @Autowired
    private AuthenticationProvider authenticationProvider;

    @Autowired
    private CorsConfigurationSource corsConfigurationSource;


    /*
     * ============================================================
     * ORBITVIEW ROLES
     * ============================================================
     */

    private static final String STRATEGIC_DIRECTOR =
            "STRATEGIC_DIRECTOR";

    private static final String ROLE_STRATEGIC_DIRECTOR =
            "ROLE_STRATEGIC_DIRECTOR";

    private static final String DEPARTMENT_HEAD =
            "DEPARTMENT_HEAD";

    private static final String ROLE_DEPARTMENT_HEAD =
            "ROLE_DEPARTMENT_HEAD";

    private static final String PROJECT_MANAGER =
            "PROJECT_MANAGER";

    private static final String ROLE_PROJECT_MANAGER =
            "ROLE_PROJECT_MANAGER";

    private static final String RESOURCE_CONTRIBUTOR =
            "RESOURCE_CONTRIBUTOR";

    private static final String ROLE_RESOURCE_CONTRIBUTOR =
            "ROLE_RESOURCE_CONTRIBUTOR";

    private static final String FINANCE_OFFICER =
            "FINANCE_OFFICER";

    private static final String ROLE_FINANCE_OFFICER =
            "ROLE_FINANCE_OFFICER";


    /*
     * ============================================================
     * SECURITY FILTER CHAIN
     * ============================================================
     */

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
                /*
                 * ----------------------------------------------------
                 * CORS
                 * ----------------------------------------------------
                 */

                .cors(cors ->
                        cors.configurationSource(
                                corsConfigurationSource
                        )
                )


                /*
                 * ----------------------------------------------------
                 * CSRF
                 * ----------------------------------------------------
                 */

                .csrf(csrf ->
                        csrf.disable()
                )


                /*
                 * ----------------------------------------------------
                 * SESSION
                 * ----------------------------------------------------
                 */

                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )


                /*
                 * ----------------------------------------------------
                 * AUTHORIZATION
                 * ----------------------------------------------------
                 *
                 * IMPORTANT:
                 *
                 * Everything inside this lambda is configuration
                 * only. Do not use .and() inside this lambda.
                 */

                .authorizeHttpRequests(auth -> {

                    /*
                     * ==================================================
                     * CORS PREFLIGHT
                     * ==================================================
                     */

                    auth.requestMatchers(
                            HttpMethod.OPTIONS,
                            "/**"
                    ).permitAll();


                    /*
                     * ==================================================
                     * PUBLIC ROOT
                     * ==================================================
                     */

                    auth.requestMatchers(
                            "/",
                            "/error"
                    ).permitAll();


                    /*
                     * ==================================================
                     * AUTHENTICATION
                     * ==================================================
                     */

                    auth.requestMatchers(
                            "/auth/**",
                            "/api/auth/**",
                            "/users/register",
                            "/api/users/register"
                    ).permitAll();


                    /*
                     * ==================================================
                     * SWAGGER
                     * ==================================================
                     */

                    auth.requestMatchers(
                            "/swagger-ui/**",
                            "/swagger-ui.html",
                            "/v3/api-docs/**"
                    ).permitAll();


                    /*
                     * ==================================================
                     * DASHBOARD
                     * ==================================================
                     */

                    auth.requestMatchers(
                            "/api/stats/**"
                    ).hasAnyAuthority(
                            STRATEGIC_DIRECTOR,
                            ROLE_STRATEGIC_DIRECTOR,
                            DEPARTMENT_HEAD,
                            ROLE_DEPARTMENT_HEAD,
                            PROJECT_MANAGER,
                            ROLE_PROJECT_MANAGER,
                            RESOURCE_CONTRIBUTOR,
                            ROLE_RESOURCE_CONTRIBUTOR,
                            FINANCE_OFFICER,
                            ROLE_FINANCE_OFFICER
                    );


                    /*
                     * ==================================================
                     * PROJECTS - GET
                     * ==================================================
                     */

                    auth.requestMatchers(
                            HttpMethod.GET,
                            "/api/projects",
                            "/api/projects/**"
                    ).hasAnyAuthority(
                            STRATEGIC_DIRECTOR,
                            ROLE_STRATEGIC_DIRECTOR,
                            DEPARTMENT_HEAD,
                            ROLE_DEPARTMENT_HEAD,
                            PROJECT_MANAGER,
                            ROLE_PROJECT_MANAGER,
                            RESOURCE_CONTRIBUTOR,
                            ROLE_RESOURCE_CONTRIBUTOR,
                            FINANCE_OFFICER,
                            ROLE_FINANCE_OFFICER
                    );


                    /*
                     * ==================================================
                     * PROJECTS - CREATE
                     * ==================================================
                     *
                     * Strategic Director
                     * Department Head
                     * Project Manager
                     */

                    auth.requestMatchers(
                            HttpMethod.POST,
                            "/api/projects"
                    ).hasAnyAuthority(
                            STRATEGIC_DIRECTOR,
                            ROLE_STRATEGIC_DIRECTOR,
                            DEPARTMENT_HEAD,
                            ROLE_DEPARTMENT_HEAD,
                            PROJECT_MANAGER,
                            ROLE_PROJECT_MANAGER
                    );


                    /*
                     * ==================================================
                     * PROJECTS - UPDATE
                     * ==================================================
                     */

                    auth.requestMatchers(
                            HttpMethod.PUT,
                            "/api/projects/**"
                    ).hasAnyAuthority(
                            STRATEGIC_DIRECTOR,
                            ROLE_STRATEGIC_DIRECTOR,
                            DEPARTMENT_HEAD,
                            ROLE_DEPARTMENT_HEAD,
                            PROJECT_MANAGER,
                            ROLE_PROJECT_MANAGER
                    );


                    /*
                     * ==================================================
                     * PROJECTS - DELETE
                     * ==================================================
                     */

                    auth.requestMatchers(
                            HttpMethod.DELETE,
                            "/api/projects/**"
                    ).hasAnyAuthority(
                            STRATEGIC_DIRECTOR,
                            ROLE_STRATEGIC_DIRECTOR,
                            DEPARTMENT_HEAD,
                            ROLE_DEPARTMENT_HEAD,
                            PROJECT_MANAGER,
                            ROLE_PROJECT_MANAGER
                    );


                    /*
                     * ==================================================
                     * PROJECT STATUS
                     * ==================================================
                     */

                    auth.requestMatchers(
                            HttpMethod.POST,
                            "/api/projects/check-statuses"
                    ).hasAnyAuthority(
                            STRATEGIC_DIRECTOR,
                            ROLE_STRATEGIC_DIRECTOR,
                            DEPARTMENT_HEAD,
                            ROLE_DEPARTMENT_HEAD,
                            PROJECT_MANAGER,
                            ROLE_PROJECT_MANAGER
                    );


                    /*
                     * ==================================================
                     * DEPARTMENTS - GET
                     * ==================================================
                     */

                    auth.requestMatchers(
                            HttpMethod.GET,
                            "/api/departments",
                            "/api/departments/**"
                    ).hasAnyAuthority(
                            STRATEGIC_DIRECTOR,
                            ROLE_STRATEGIC_DIRECTOR,
                            DEPARTMENT_HEAD,
                            ROLE_DEPARTMENT_HEAD,
                            PROJECT_MANAGER,
                            ROLE_PROJECT_MANAGER,
                            RESOURCE_CONTRIBUTOR,
                            ROLE_RESOURCE_CONTRIBUTOR,
                            FINANCE_OFFICER,
                            ROLE_FINANCE_OFFICER
                    );


                    /*
                     * ==================================================
                     * DEPARTMENTS - CREATE
                     * ==================================================
                     *
                     * Strategic Director only.
                     */

                    auth.requestMatchers(
                            HttpMethod.POST,
                            "/api/departments"
                    ).hasAnyAuthority(
                            STRATEGIC_DIRECTOR,
                            ROLE_STRATEGIC_DIRECTOR
                    );


                    /*
                     * ==================================================
                     * DEPARTMENTS - UPDATE
                     * ==================================================
                     */

                    auth.requestMatchers(
                            HttpMethod.PUT,
                            "/api/departments/**"
                    ).hasAnyAuthority(
                            STRATEGIC_DIRECTOR,
                            ROLE_STRATEGIC_DIRECTOR
                    );


                    /*
                     * ==================================================
                     * DEPARTMENTS - DELETE
                     * ==================================================
                     */

                    auth.requestMatchers(
                            HttpMethod.DELETE,
                            "/api/departments/**"
                    ).hasAnyAuthority(
                            STRATEGIC_DIRECTOR,
                            ROLE_STRATEGIC_DIRECTOR
                    );


                    /*
                     * ==================================================
                     * DEPARTMENT BUDGET
                     * ==================================================
                     */

                    auth.requestMatchers(
                            HttpMethod.POST,
                            "/api/departments/*/budget"
                    ).hasAnyAuthority(
                            STRATEGIC_DIRECTOR,
                            ROLE_STRATEGIC_DIRECTOR
                    );


                    /*
                     * ==================================================
                     * RESOURCES
                     * ==================================================
                     */

                    auth.requestMatchers(
                            "/api/resources/**"
                    ).authenticated();


                    /*
                     * ==================================================
                     * USERS
                     * ==================================================
                     */

                    auth.requestMatchers(
                            "/api/users/**"
                    ).authenticated();


                    /*
                     * ==================================================
                     * REPORTS
                     * ==================================================
                     */

                    auth.requestMatchers(
                            "/api/reports/**"
                    ).hasAnyAuthority(
                            STRATEGIC_DIRECTOR,
                            ROLE_STRATEGIC_DIRECTOR,
                            DEPARTMENT_HEAD,
                            ROLE_DEPARTMENT_HEAD,
                            PROJECT_MANAGER,
                            ROLE_PROJECT_MANAGER,
                            RESOURCE_CONTRIBUTOR,
                            ROLE_RESOURCE_CONTRIBUTOR,
                            FINANCE_OFFICER,
                            ROLE_FINANCE_OFFICER
                    );


                    /*
                     * ==================================================
                     * TRANSACTIONS
                     * ==================================================
                     */

                    auth.requestMatchers(
                            "/api/transactions/**"
                    ).authenticated();


                    /*
                     * ==================================================
                     * EVERYTHING ELSE
                     * ==================================================
                     */

                    auth.anyRequest().authenticated();
                })


                /*
                 * ----------------------------------------------------
                 * AUTHENTICATION PROVIDER
                 * ----------------------------------------------------
                 */

                .authenticationProvider(
                        authenticationProvider
                )


                /*
                 * ----------------------------------------------------
                 * JWT FILTER
                 * ----------------------------------------------------
                 */

                .addFilterBefore(
                        jwtFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }
}