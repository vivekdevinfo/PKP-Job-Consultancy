# Build
FROM eclipse-temurin:21-jdk AS build
WORKDIR /src
COPY pom.xml .
RUN --mount=type=cache,target=/root/.m2 apt-get update -qq && apt-get install -y -qq maven >/dev/null && mvn -q -B dependency:go-offline
COPY src ./src
RUN --mount=type=cache,target=/root/.m2 mvn -q -B -DskipTests package

# Run as a non-root user
FROM eclipse-temurin:21-jre
RUN useradd --system --uid 10001 pkp
WORKDIR /app
COPY --from=build /src/target/careerconnect-api-*.jar app.jar
USER 10001
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "/app/app.jar"]
