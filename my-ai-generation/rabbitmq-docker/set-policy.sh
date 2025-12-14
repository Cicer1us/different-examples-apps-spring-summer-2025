#!/bin/bash

# Wait until RabbitMQ is ready
until rabbitmqctl status; do
  echo "Waiting for RabbitMQ to be ready..."
  sleep 2
done

# Apply policy to generation_queue
rabbitmqctl set_policy generation-queue-policy "^generation_queue$" \
  '{"delivery-limit":3}' --apply-to "quorum_queues"
