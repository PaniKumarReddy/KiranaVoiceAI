FROM eclipse-temurin:25-jdk AS build

WORKDIR /app

COPY .mvn .mvn
COPY mvnw pom.xml ./

RUN sed -i 's/\r$//' mvnw && chmod +x mvnw

RUN ./mvnw -B dependency:go-offline

COPY src ./src

RUN ./mvnw -B clean package -DskipTests \
    && JAR_FILE=$(find target -maxdepth 1 -type f -name "*.jar" ! -name "*-sources.jar" ! -name "*-javadoc.jar" | head -n 1) \
    && test -n "$JAR_FILE" \
    && cp "$JAR_FILE" /app/application.jar

FROM eclipse-temurin:25-jre

WORKDIR /app

RUN groupadd --system kirana \
    && useradd --system --gid kirana kirana

COPY --from=build --chown=kirana:kirana \
    /app/application.jar /app/application.jar

USER kirana

ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75.0"
ENV TZ=Asia/Kolkata

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "/app/application.jar"]