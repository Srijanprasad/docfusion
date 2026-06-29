# ============================================================
# Stage 1: Backend Build (Maven + JDK 21)
# ============================================================
FROM maven:3.9-eclipse-temurin-21 AS backend-build
WORKDIR /app
COPY backend/pom.xml .
RUN mvn dependency:go-offline -B -q
COPY backend/src ./src
RUN mvn clean package -DskipTests -Pproduction -q && \
    mv target/docfusion-backend-*.jar app.jar

# ============================================================
# Stage 2: Frontend Build (Node 22)
# ============================================================
FROM node:22-alpine AS frontend-build
WORKDIR /app
COPY frontend/package*.json ./
RUN npm ci --legacy-peer-deps --no-audit --no-fund
COPY frontend/ .
RUN npm run build:electron -- --stats-json=false && \
    rm -rf node_modules

# ============================================================
# Stage 3: Production Runtime (JRE 21 Slim)
# ============================================================
FROM eclipse-temurin:21-jre-alpine AS backend-runtime

# Tesseract + native dependencies
RUN apk add --no-cache --update \
    tesseract-ocr tesseract-ocr-data-eng \
    tesseract-ocr-data-deu tesseract-ocr-data-fra \
    tesseract-ocr-data-spa tesseract-ocr-data-ita \
    tesseract-ocr-data-por tesseract-ocr-data-nld \
    tesseract-ocr-data-jpn tesseract-ocr-data-zho \
    tesseract-ocr-data-rus tesseract-ocr-data-ara \
    tesseract-ocr-data-hin tesseract-ocr-data-kor \
    libpng libjpeg-turbo libwebp zlib curl \
    fontconfig ttf-dejavu

# Create non-root user
RUN addgroup -S docfusion && \
    adduser -S docfusion -G docfusion && \
    mkdir -p /home/docfusion/.docfusion/logs && \
    chown -R docfusion:docfusion /home/docfusion/.docfusion

WORKDIR /app
COPY --from=backend-build /app/app.jar .
COPY --from=frontend-build /app/dist /app/dist

USER docfusion
EXPOSE 8089

ENV SPRING_PROFILES_ACTIVE=prod
ENV JAVA_TOOL_OPTIONS="-XX:+UseZGC -XX:MaxRAMPercentage=75 -Djava.security.egd=file:/dev/./urandom"
ENV TESSDATA_PREFIX=/usr/share/tessdata

VOLUME ["/home/docfusion/.docfusion"]

HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD curl -sf http://localhost:8089/actuator/health || exit 1

ENTRYPOINT ["java", "-jar", "app.jar"]

# ============================================================
# Stage 4: NGINX Frontend Server (optional, for web mode)
# ============================================================
FROM nginx:alpine AS nginx-runtime
RUN apk add --no-cache curl
COPY --from=frontend-build /app/dist/frontend/browser /usr/share/nginx/html
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -sf http://localhost:80/health || curl -sf http://localhost:80 || exit 1
