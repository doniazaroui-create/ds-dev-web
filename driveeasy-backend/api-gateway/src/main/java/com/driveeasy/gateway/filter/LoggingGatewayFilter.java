package com.driveeasy.gateway.filter;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.UUID;

@Component
public class LoggingGatewayFilter implements GlobalFilter, Ordered {

    private static final Logger log = LoggerFactory.getLogger(LoggingGatewayFilter.class);

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        long startTime = System.currentTimeMillis();
        ServerHttpRequest request = exchange.getRequest();
        String traceId = UUID.randomUUID().toString().substring(0, 8);

        log.info("[GATEWAY-IN] [{}] {} {} - Origin: {}",
                traceId,
                request.getMethod(),
                request.getURI().getPath(),
                request.getHeaders().getOrigin());

        // Ajouter un en-tete de traçage DriveEasy dans la requete forwardee
        ServerHttpRequest modifiedRequest = request.mutate()
                .header("X-DriveEasy-Gateway-TraceId", traceId)
                .build();

        // Enregistrer les en-tetes de reponse avant que les headers ne soient verrouilles en lecture seule
        exchange.getResponse().beforeCommit(() -> {
            try {
                if (!exchange.getResponse().isCommitted()) {
                    exchange.getResponse().getHeaders().add("X-Gateway-TraceId", traceId);
                    exchange.getResponse().getHeaders().add("X-Response-Time-Millis", String.valueOf(System.currentTimeMillis() - startTime));
                }
            } catch (Exception ignored) {
            }
            return Mono.empty();
        });

        return chain.filter(exchange.mutate().request(modifiedRequest).build())
                .doFinally(signalType -> {
                    long duration = System.currentTimeMillis() - startTime;
                    ServerHttpResponse response = exchange.getResponse();
                    log.info("[GATEWAY-OUT] [{}] Status: {} (Temps d'execution : {} ms)",
                            traceId,
                            response.getStatusCode(),
                            duration);
                });
    }

    @Override
    public int getOrder() {
        return -1;
    }
}
