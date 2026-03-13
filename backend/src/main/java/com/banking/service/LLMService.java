package com.banking.service;

import com.banking.model.Transaction;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.util.*;

@Service
public class LLMService {

    @Value("${openai.api.key}")
    private String openAiKey;

    public String getSpendingInsights(List<Transaction> transactions) {
        StringBuilder summary = new StringBuilder("Here are my recent transactions:\n");
        transactions.forEach(tx ->
                summary.append(String.format("- %s: $%s (%s) - %s\n",
                        tx.getType(), tx.getAmount(), tx.getCategory(),
                        tx.getDescription() != null ? tx.getDescription() : "No description")));

        String prompt = summary + "\nAnalyze my spending. Provide 3-4 sentences covering: " +
                "spending patterns, any unusual transactions, categories I spend most on, " +
                "and one actionable suggestion to improve my finances.";

        RestTemplate restTemplate = new RestTemplate();

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(openAiKey);
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> body = new HashMap<>();
        body.put("model", "gpt-3.5-turbo");
        body.put("messages", List.of(Map.of("role", "user", "content", prompt)));
        body.put("max_tokens", 300);
        body.put("temperature", 0.7);

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);

        Map<String, Object> response = restTemplate.postForObject(
                "https://api.openai.com/v1/chat/completions", request, Map.class);

        List<Map<String, Object>> choices = (List<Map<String, Object>>) response.get("choices");
        Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
        return (String) message.get("content");
    }
}
