import pika
import time
import signal
import sys
import json
from src.schemas import MediaGenerationQueueEvent
from pika.exceptions import ChannelClosed, ConnectionClosed, AMQPError

connection_params = pika.ConnectionParameters(
    host='localhost',
    port=5672,
    virtual_host='/',
    heartbeat=600,
    blocked_connection_timeout=300,
    credentials=pika.PlainCredentials(
        username='user',
        password='password'
    )
)

EXCHANGE_NAME = 'media_generation'

generation_queue = 'generation_queue'
result_queue = 'result_queue'

media_generation_routing_key = 'media.generation'
media_generation_result_routing_key = 'media.generation_result'

def connect_and_consume():
    try:
        
        connection = pika.BlockingConnection(connection_params)

        channel1 = connection.channel()
        channel1.exchange_declare(exchange=EXCHANGE_NAME, exchange_type='topic', durable=True)

        channel2 = connection.channel()
        channel2.exchange_declare(exchange=EXCHANGE_NAME, exchange_type='topic', durable=True)


        result = channel1.queue_declare(queue=generation_queue, durable=True, arguments={
            'x-queue-type': 'quorum'
        })

        channel1.queue_bind(
            exchange=EXCHANGE_NAME,
            queue=generation_queue,
            routing_key=media_generation_routing_key,
        )


        def callback(ch, method, properties, body):

            print(f"Received: {body}")
            parsed_body = json.loads(body.decode('utf-8'))
            print(f"Processing: {parsed_body}")

            try:
                
                media_generation_queue_event = MediaGenerationQueueEvent(
                    **parsed_body
                )
                
                time.sleep(3)

                channel2.basic_publish(
                    exchange=EXCHANGE_NAME,
                    routing_key=media_generation_result_routing_key,
                    body=media_generation_queue_event.model_dump_json()
                )

                print(f"Sent: 'Processed: {body}' to {media_generation_result_routing_key}'")

                ch.basic_ack(delivery_tag=method.delivery_tag)
            except Exception as e:
                print(f"Error processing message: {e}")
                ch.basic_nack(delivery_tag=method.delivery_tag, requeue=True)

        channel1.basic_consume(
            queue=generation_queue,
            on_message_callback=callback,
            auto_ack=False
        )

        print('Waiting for media generation messages. To exit, press Ctrl+C')
        
        def graceful_shutdown(signum, frame):
            print("\n🛑 Shutting down gracefully...")
            channel1.stop_consuming()
            connection.close()
            print("✅ Connection closed. Bye!")
            sys.exit(0)

        signal.signal(signal.SIGINT, graceful_shutdown)  # Handles Ctrl+C
        signal.signal(signal.SIGTERM, graceful_shutdown) # Handles kill
        
        channel1.start_consuming()
        
    except ChannelClosed as e:
        print(f"Channel closed: {e}")
        
    except ConnectionClosed as e:
        print(f"Connection closed: {e}")
        
    except AMQPError as e:
        print(f"AMQP error: {e}")
        
    except KeyboardInterrupt:
        print("Interrupted. Closing...")
        channel1.stop_consuming()
        connection.close()
        
    except Exception as e:
        print(f"🔥 Unexpected error: {e}")


while True:
    connect_and_consume()
    print("🔁 Reconnecting in 5 seconds...")
    time.sleep(5)