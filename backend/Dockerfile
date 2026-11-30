# ---- Build stage: compile and package the Spring Boot jar ----
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app

COPY .mvn .mvn
COPY pom.xml .
RUN mvn -B -q dependency:go-offline

COPY src src
# Tests are executed by the CI pipeline before the image is built
RUN mvn -B -q package -DskipTests

# ---- Runtime stage: minimal JRE image, non-root user ----
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

RUN addgroup -S -g 10001 app && adduser -S -u 10001 -G app app

COPY --from=build --chown=10001:10001 /app/target/task-manager-*.jar app.jar

USER 10001
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
