package com.pkp.careerconnect.local;

import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import javax.sql.DataSource;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.session.MapSessionRepository;
import org.springframework.session.config.annotation.web.http.EnableSpringHttpSession;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;

import java.util.concurrent.ConcurrentHashMap;

/**
 * DEV ONLY. Compiled only with {@code mvn -Plocal} and active only under the "local" Spring profile.
 * Lets the whole platform run on a machine that has nothing but Java 21 and Maven:
 * an embedded PostgreSQL 16, in-memory sessions, and the prebuilt static web app served on port 8080.
 */
@Configuration
@Profile("local")
@EnableSpringHttpSession
public class LocalDevConfig implements WebMvcConfigurer {

    private static final Logger log = LoggerFactory.getLogger(LocalDevConfig.class);

    private final Path webDir;

    public LocalDevConfig(@Value("${pkp.local.web-dir}") String webDir) {
        this.webDir = Path.of(webDir).toAbsolutePath().normalize();
    }

    /** Real PostgreSQL binaries from Maven Central, unpacked to a temp folder; data kept between runs. */
    @Bean(destroyMethod = "close")
    EmbeddedPostgres embeddedPostgres(@Value("${pkp.local.db-dir}") String dataDir,
                                      @Value("${pkp.local.db-port}") int port) throws IOException {
        Path dir = Path.of(dataDir).toAbsolutePath().normalize();
        Files.createDirectories(dir);
        log.warn("DEV ONLY: starting embedded PostgreSQL on port {} with data in {}", port, dir);
        return EmbeddedPostgres.builder()
                .setPort(port)
                .setDataDirectory(dir)
                .setCleanDataDirectory(false)
                .start();
    }

    @Bean
    DataSource dataSource(EmbeddedPostgres postgres) {
        return postgres.getPostgresDatabase();
    }

    /** Sessions in memory: signing in again is needed after each restart. */
    @Bean
    MapSessionRepository sessionRepository() {
        return new MapSessionRepository(new ConcurrentHashMap<>());
    }

    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        registry.addViewController("/").setViewName("forward:/index.html");
    }

    /**
     * Serves the static export of the Next.js app (apps/web/dist-static). Clean URLs such as /login map to
     * /login/index.html; unknown paths get the site's 404 page.
     */
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        if (!Files.isDirectory(webDir)) {
            log.warn("DEV ONLY: web folder {} not found; only the API will be available", webDir);
            return;
        }
        log.warn("DEV ONLY: serving the web app from {}", webDir);
        registry.addResourceHandler("/**")
                .addResourceLocations(new FileSystemResource(webDir.toString() + "/"))
                .resourceChain(false)
                .addResolver(new PathResourceResolver() {
                    @Override
                    protected Resource getResource(String resourcePath, Resource location) throws IOException {
                        if (resourcePath.startsWith("api/") || resourcePath.startsWith("actuator/")) {
                            return null;
                        }
                        Resource direct = super.getResource(resourcePath, location);
                        if (direct != null && direct.isReadable() && direct.getFile().isFile()) {
                            return direct;
                        }
                        String base = resourcePath.isEmpty() || resourcePath.endsWith("/")
                                ? resourcePath : resourcePath + "/";
                        Resource index = super.getResource(base + "index.html", location);
                        if (index != null && index.isReadable()) {
                            return index;
                        }
                        return super.getResource("404.html", location);
                    }
                });
    }
}
